import { Router, Request, Response } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { db } from "../db";
import { logger } from "../logger";
import { eq, and, desc, sql, count } from "drizzle-orm";
import { z } from "zod";
import PDFDocument from "pdfkit";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  Table,
  TableCell,
  TableRow,
  WidthType,
  BorderStyle,
  AlignmentType,
} from "docx";
import {
  organizationRcsaControls,
  organizationRcsaControlVersions,
  rcsaExports,
  trustCenterConfigs,
  insertOrganizationRcsaControlSchema,
  insertOrganizationRcsaControlVersionSchema,
  insertRcsaExportSchema,
} from "@shared/schema";
import {
  ALL_RCSA_CONTROLS,
  getRCSAControlById,
  getRCSAStats,
  getRCSAFrameworks,
  getHighRiskRCSAControls,
  getRCSAControlsByRegulation,
} from "../rcsa-templates";
import { drawHalogateHeader, HALOGATE_COLORS, HALOGATE_INFO } from "../documents/pdfBranding";
import { emitPlatformEvent, PLATFORM_EVENTS } from "../events/events";
import { asyncHandler } from "../asyncHandler";

const router = Router();

const rcsaTemplatesMap = new Map(
  ALL_RCSA_CONTROLS.map((c) => [c.controlId, c])
);

const updateOrgControlSchema = z.object({
  controlStatement: z
    .object({
      who: z.string(),
      what: z.string(),
      when: z.string(),
      how: z.string(),
      evidence: z.array(z.string()),
    })
    .optional(),
  riskScoring: z
    .object({
      inherentLikelihood: z.number().min(1).max(5),
      inherentImpact: z.number().min(1).max(5),
      controlEffectiveness: z.number().min(1).max(5),
      residualLikelihood: z.number().min(1).max(5),
      residualImpact: z.number().min(1).max(5),
    })
    .optional(),
  controlOwner: z.string().optional(),
  frequency: z.string().optional(),
  testProcedures: z.array(z.string()).optional(),
  implementationStatus: z
    .enum(["not_started", "in_progress", "implemented", "tested"])
    .optional(),
  notes: z.string().optional(),
  changeReason: z.string().optional(),
});

const createOrgControlSchema = z.object({
  baseControlId: z.string(),
  controlStatement: z
    .object({
      who: z.string(),
      what: z.string(),
      when: z.string(),
      how: z.string(),
      evidence: z.array(z.string()),
    })
    .optional(),
  riskScoring: z
    .object({
      inherentLikelihood: z.number().min(1).max(5),
      inherentImpact: z.number().min(1).max(5),
      controlEffectiveness: z.number().min(1).max(5),
      residualLikelihood: z.number().min(1).max(5),
      residualImpact: z.number().min(1).max(5),
    })
    .optional(),
  controlOwner: z.string().optional(),
  frequency: z.string().optional(),
  testProcedures: z.array(z.string()).optional(),
  implementationStatus: z
    .enum(["not_started", "in_progress", "implemented", "tested"])
    .optional(),
  notes: z.string().optional(),
});

const bulkCustomizeSchema = z.object({
  baseControlIds: z.array(z.string()).min(1),
  defaultValues: z
    .object({
      controlOwner: z.string().optional(),
      implementationStatus: z
        .enum(["not_started", "in_progress", "implemented", "tested"])
        .optional(),
    })
    .optional(),
});

const bulkExportSchema = z.object({
  controlIds: z.array(z.string()).min(1),
  exportType: z.enum(["pdf", "docx"]),
});

router.get("/controls", isAuthenticated, (req: Request, res: Response) => {
  try {
    const {
      framework,
      category,
      controlType,
      priority,
      regulation,
      search,
      page = "1",
      limit = "20",
    } = req.query;

    let filtered = [...ALL_RCSA_CONTROLS];

    if (framework) {
      filtered = filtered.filter(
        (c) => c.framework.toLowerCase() === String(framework).toLowerCase()
      );
    }
    if (category) {
      filtered = filtered.filter(
        (c) => c.category.toLowerCase() === String(category).toLowerCase()
      );
    }
    if (controlType) {
      filtered = filtered.filter(
        (c) => c.controlType.toLowerCase() === String(controlType).toLowerCase()
      );
    }
    if (priority) {
      filtered = filtered.filter(
        (c) => c.priority.toLowerCase() === String(priority).toLowerCase()
      );
    }
    if (regulation) {
      filtered = filtered.filter(
        (c) =>
          c.framework.toLowerCase().includes(String(regulation).toLowerCase()) ||
          c.controlId.toLowerCase().includes(String(regulation).toLowerCase())
      );
    }
    if (search) {
      const s = String(search).toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.title.toLowerCase().includes(s) ||
          c.controlStatement.what.toLowerCase().includes(s) ||
          c.controlId.toLowerCase().includes(s) ||
          c.category.toLowerCase().includes(s)
      );
    }

    const p = parseInt(String(page));
    const l = parseInt(String(limit));
    const start = (p - 1) * l;
    const paginated = filtered.slice(start, start + l);

    res.json({
      controls: paginated,
      total: filtered.length,
      page: p,
      limit: l,
      totalPages: Math.ceil(filtered.length / l),
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch RCSA controls" });
  }
});

router.get("/controls/:controlId", isAuthenticated, (req: Request, res: Response) => {
  const control = getRCSAControlById(req.params.controlId);
  if (!control) {
    return res.status(404).json({ error: "RCSA control not found" });
  }
  res.json(control);
});

router.get("/stats", isAuthenticated, (_req: Request, res: Response) => {
  res.json(getRCSAStats());
});

router.get("/frameworks", isAuthenticated, (_req: Request, res: Response) => {
  res.json(getRCSAFrameworks());
});

router.get("/high-risk", isAuthenticated, (_req: Request, res: Response) => {
  res.json(getHighRiskRCSAControls());
});

router.get("/by-regulation/:regulation", isAuthenticated, (req: Request, res: Response) => {
  res.json(getRCSAControlsByRegulation(req.params.regulation));
});

router.get(
  "/orgs/:orgProfileId/rcsa-controls",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { orgProfileId } = req.params;
      const { page = "1", limit = "20", status, search } = req.query;

      const p = parseInt(String(page));
      const l = parseInt(String(limit));
      const offset = (p - 1) * l;

      let conditions = [eq(organizationRcsaControls.orgProfileId, orgProfileId)];

      if (status) {
        conditions.push(
          eq(
            organizationRcsaControls.implementationStatus,
            status as "not_started" | "in_progress" | "implemented" | "tested"
          )
        );
      }

      const controls = await db
        .select()
        .from(organizationRcsaControls)
        .where(and(...conditions))
        .orderBy(desc(organizationRcsaControls.updatedAt))
        .limit(l)
        .offset(offset);

      const [countResult] = await db
        .select({ count: count() })
        .from(organizationRcsaControls)
        .where(and(...conditions));

      const total = countResult?.count || 0;

      const enrichedControls = controls.map((oc) => {
        const baseControl = rcsaTemplatesMap.get(oc.baseControlId);
        return {
          ...oc,
          baseControl: baseControl
            ? {
                controlId: baseControl.controlId,
                framework: baseControl.framework,
                category: baseControl.category,
                title: baseControl.title,
                priority: baseControl.priority,
                controlType: baseControl.controlType,
              }
            : null,
        };
      });

      res.json({
        controls: enrichedControls,
        total,
        page: p,
        limit: l,
        totalPages: Math.ceil(Number(total) / l),
      });
    } catch (error) {
      logger.error("Error fetching org RCSA controls", { error });
      res.status(500).json({ error: "Failed to fetch organization RCSA controls" });
    }
  })
);

router.get(
  "/orgs/:orgProfileId/rcsa-controls/:id",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { orgProfileId, id } = req.params;

      const [control] = await db
        .select()
        .from(organizationRcsaControls)
        .where(
          and(
            eq(organizationRcsaControls.id, id),
            eq(organizationRcsaControls.orgProfileId, orgProfileId)
          )
        );

      if (!control) {
        return res.status(404).json({ error: "Organization RCSA control not found" });
      }

      const baseControl = rcsaTemplatesMap.get(control.baseControlId);

      const versions = await db
        .select()
        .from(organizationRcsaControlVersions)
        .where(eq(organizationRcsaControlVersions.controlId, id))
        .orderBy(desc(organizationRcsaControlVersions.version))
        .limit(10);

      res.json({
        ...control,
        baseControl: baseControl || null,
        versions,
      });
    } catch (error) {
      logger.error("Error fetching org RCSA control", { error });
      res.status(500).json({ error: "Failed to fetch organization RCSA control" });
    }
  })
);

router.post(
  "/orgs/:orgProfileId/rcsa-controls",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { orgProfileId } = req.params;
      const userId = (req as any).user?.id || "system";

      const parsed = createOrgControlSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid request body", details: parsed.error.errors });
      }

      const { baseControlId, ...overrides } = parsed.data;

      const baseControl = rcsaTemplatesMap.get(baseControlId);
      if (!baseControl) {
        return res.status(404).json({ error: "Base control template not found" });
      }

      const [existing] = await db
        .select()
        .from(organizationRcsaControls)
        .where(
          and(
            eq(organizationRcsaControls.orgProfileId, orgProfileId),
            eq(organizationRcsaControls.baseControlId, baseControlId)
          )
        );

      if (existing) {
        return res.status(409).json({
          error: "Control already customized for this organization",
          existingId: existing.id,
        });
      }

      const controlStatement = overrides.controlStatement || {
        who: baseControl.controlStatement.who,
        what: baseControl.controlStatement.what,
        when: baseControl.controlStatement.when,
        how: baseControl.controlStatement.how,
        evidence: baseControl.controlStatement.evidence,
      };

      const riskScoring = overrides.riskScoring || {
        inherentLikelihood: baseControl.riskScoring.inherentLikelihood,
        inherentImpact: baseControl.riskScoring.inherentImpact,
        controlEffectiveness: baseControl.riskScoring.controlEffectiveness,
        residualLikelihood: baseControl.riskScoring.residualLikelihood,
        residualImpact: baseControl.riskScoring.residualImpact,
      };

      const [newControl] = await db
        .insert(organizationRcsaControls)
        .values({
          orgProfileId,
          baseControlId,
          controlStatement,
          riskScoring,
          controlOwner: overrides.controlOwner || baseControl.controlOwner,
          frequency: overrides.frequency || baseControl.frequency,
          testProcedures: overrides.testProcedures ||
            baseControl.testProcedures.map((tp) => tp.description),
          implementationStatus: overrides.implementationStatus || "not_started",
          notes: overrides.notes,
          lastEditedBy: userId,
          lastEditedAt: new Date(),
        })
        .returning();

      await db.insert(organizationRcsaControlVersions).values({
        controlId: newControl.id,
        version: 1,
        changes: {
          controlStatement,
          riskScoring,
          controlOwner: newControl.controlOwner || undefined,
          frequency: newControl.frequency || undefined,
          testProcedures: newControl.testProcedures || undefined,
          implementationStatus: newControl.implementationStatus || undefined,
          notes: newControl.notes || undefined,
        },
        editedBy: userId,
        changeReason: "Initial customization from base template",
      });

      emitPlatformEvent(PLATFORM_EVENTS.RCSA_CONTROL_CUSTOMIZED, orgProfileId, {
        controlId: newControl.id,
        baseControlId: baseControl.controlId,
        controlTitle: baseControl.title,
        framework: baseControl.framework,
      });

      res.status(201).json({
        ...newControl,
        baseControl: {
          controlId: baseControl.controlId,
          framework: baseControl.framework,
          category: baseControl.category,
          title: baseControl.title,
          priority: baseControl.priority,
        },
      });
    } catch (error) {
      logger.error("Error creating org RCSA control", { error });
      res.status(500).json({ error: "Failed to create organization RCSA control" });
    }
  })
);

router.patch(
  "/orgs/:orgProfileId/rcsa-controls/:id",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { orgProfileId, id } = req.params;
      const userId = (req as any).user?.id || "system";

      const parsed = updateOrgControlSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid request body", details: parsed.error.errors });
      }

      const { changeReason, ...updates } = parsed.data;

      const [existing] = await db
        .select()
        .from(organizationRcsaControls)
        .where(
          and(
            eq(organizationRcsaControls.id, id),
            eq(organizationRcsaControls.orgProfileId, orgProfileId)
          )
        );

      if (!existing) {
        return res.status(404).json({ error: "Organization RCSA control not found" });
      }

      const [latestVersion] = await db
        .select()
        .from(organizationRcsaControlVersions)
        .where(eq(organizationRcsaControlVersions.controlId, id))
        .orderBy(desc(organizationRcsaControlVersions.version))
        .limit(1);

      const nextVersion = (latestVersion?.version || 0) + 1;

      const updateData: Record<string, any> = {
        lastEditedBy: userId,
        lastEditedAt: new Date(),
        updatedAt: new Date(),
      };

      const changes: Record<string, any> = {};

      if (updates.controlStatement) {
        updateData.controlStatement = updates.controlStatement;
        changes.controlStatement = updates.controlStatement;
      }
      if (updates.riskScoring) {
        updateData.riskScoring = updates.riskScoring;
        changes.riskScoring = updates.riskScoring;
      }
      if (updates.controlOwner !== undefined) {
        updateData.controlOwner = updates.controlOwner;
        changes.controlOwner = updates.controlOwner;
      }
      if (updates.frequency !== undefined) {
        updateData.frequency = updates.frequency;
        changes.frequency = updates.frequency;
      }
      if (updates.testProcedures !== undefined) {
        updateData.testProcedures = updates.testProcedures;
        changes.testProcedures = updates.testProcedures;
      }
      if (updates.implementationStatus !== undefined) {
        updateData.implementationStatus = updates.implementationStatus;
        changes.implementationStatus = updates.implementationStatus;
      }
      if (updates.notes !== undefined) {
        updateData.notes = updates.notes;
        changes.notes = updates.notes;
      }

      const [updatedControl] = await db
        .update(organizationRcsaControls)
        .set(updateData)
        .where(eq(organizationRcsaControls.id, id))
        .returning();

      await db.insert(organizationRcsaControlVersions).values({
        controlId: id,
        version: nextVersion,
        changes,
        editedBy: userId,
        changeReason: changeReason || "Updated control",
      });

      const baseControl = rcsaTemplatesMap.get(updatedControl.baseControlId);

      emitPlatformEvent(PLATFORM_EVENTS.RCSA_CONTROL_UPDATED, orgProfileId, {
        controlId: id,
        baseControlId: updatedControl.baseControlId,
        controlTitle: baseControl?.title || updatedControl.baseControlId,
        framework: baseControl?.framework,
        version: nextVersion,
      });

      res.json({
        ...updatedControl,
        baseControl: baseControl
          ? {
              controlId: baseControl.controlId,
              framework: baseControl.framework,
              category: baseControl.category,
              title: baseControl.title,
              priority: baseControl.priority,
            }
          : null,
        version: nextVersion,
      });
    } catch (error) {
      logger.error("Error updating org RCSA control", { error });
      res.status(500).json({ error: "Failed to update organization RCSA control" });
    }
  })
);

router.delete(
  "/orgs/:orgProfileId/rcsa-controls/:id",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { orgProfileId, id } = req.params;

      const [existing] = await db
        .select()
        .from(organizationRcsaControls)
        .where(
          and(
            eq(organizationRcsaControls.id, id),
            eq(organizationRcsaControls.orgProfileId, orgProfileId)
          )
        );

      if (!existing) {
        return res.status(404).json({ error: "Organization RCSA control not found" });
      }

      await db
        .delete(organizationRcsaControlVersions)
        .where(eq(organizationRcsaControlVersions.controlId, id));

      await db
        .delete(organizationRcsaControls)
        .where(eq(organizationRcsaControls.id, id));

      res.json({ success: true, message: "Control deleted successfully" });
    } catch (error) {
      logger.error("Error deleting org RCSA control", { error });
      res.status(500).json({ error: "Failed to delete organization RCSA control" });
    }
  })
);

router.post(
  "/orgs/:orgProfileId/rcsa-controls/bulk-customize",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { orgProfileId } = req.params;
      const userId = (req as any).user?.id || "system";

      const parsed = bulkCustomizeSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid request body", details: parsed.error.errors });
      }

      const { baseControlIds, defaultValues } = parsed.data;

      const existingControls = await db
        .select()
        .from(organizationRcsaControls)
        .where(eq(organizationRcsaControls.orgProfileId, orgProfileId));

      const existingBaseIds = new Set(existingControls.map((c) => c.baseControlId));

      const results = {
        created: [] as string[],
        skipped: [] as string[],
        notFound: [] as string[],
      };

      for (const baseControlId of baseControlIds) {
        if (existingBaseIds.has(baseControlId)) {
          results.skipped.push(baseControlId);
          continue;
        }

        const baseControl = rcsaTemplatesMap.get(baseControlId);
        if (!baseControl) {
          results.notFound.push(baseControlId);
          continue;
        }

        const controlStatement = {
          who: baseControl.controlStatement.who,
          what: baseControl.controlStatement.what,
          when: baseControl.controlStatement.when,
          how: baseControl.controlStatement.how,
          evidence: baseControl.controlStatement.evidence,
        };

        const riskScoring = {
          inherentLikelihood: baseControl.riskScoring.inherentLikelihood,
          inherentImpact: baseControl.riskScoring.inherentImpact,
          controlEffectiveness: baseControl.riskScoring.controlEffectiveness,
          residualLikelihood: baseControl.riskScoring.residualLikelihood,
          residualImpact: baseControl.riskScoring.residualImpact,
        };

        const [newControl] = await db
          .insert(organizationRcsaControls)
          .values({
            orgProfileId,
            baseControlId,
            controlStatement,
            riskScoring,
            controlOwner: defaultValues?.controlOwner || baseControl.controlOwner,
            frequency: baseControl.frequency,
            testProcedures: baseControl.testProcedures.map((tp) => tp.description),
            implementationStatus: defaultValues?.implementationStatus || "not_started",
            lastEditedBy: userId,
            lastEditedAt: new Date(),
          })
          .returning();

        await db.insert(organizationRcsaControlVersions).values({
          controlId: newControl.id,
          version: 1,
          changes: {
            controlStatement,
            riskScoring,
            controlOwner: newControl.controlOwner || undefined,
            frequency: newControl.frequency || undefined,
            testProcedures: newControl.testProcedures || undefined,
            implementationStatus: newControl.implementationStatus || undefined,
          },
          editedBy: userId,
          changeReason: "Bulk customization from base template",
        });

        results.created.push(baseControlId);
      }

      res.status(201).json({
        success: true,
        results,
        summary: {
          total: baseControlIds.length,
          created: results.created.length,
          skipped: results.skipped.length,
          notFound: results.notFound.length,
        },
      });
    } catch (error) {
      logger.error("Error bulk customizing controls", { error });
      res.status(500).json({ error: "Failed to bulk customize controls" });
    }
  })
);

router.post(
  "/orgs/:orgProfileId/rcsa-controls/bulk-export/download",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { orgProfileId } = req.params;

      const parsed = bulkExportSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid request body", details: parsed.error.errors });
      }

      const { controlIds, exportType } = parsed.data;

      const controls = await db
        .select()
        .from(organizationRcsaControls)
        .where(
          and(
            eq(organizationRcsaControls.orgProfileId, orgProfileId),
            sql`${organizationRcsaControls.id} = ANY(${controlIds})`
          )
        );

      if (controls.length === 0) {
        return res.status(404).json({ error: "No controls found for export" });
      }

      emitPlatformEvent(PLATFORM_EVENTS.RCSA_CONTROL_EXPORTED, orgProfileId, {
        exportType,
        exportCount: controls.length,
        controlIds,
      });

      const branding = await getOrgBranding(orgProfileId);

      if (exportType === "pdf") {
        const doc = new PDFDocument({
          size: "A4",
          margins: { top: 50, bottom: 50, left: 50, right: 50 },
        });

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="rcsa-controls-bulk-export.pdf"`
        );

        doc.pipe(res);

        const pageWidth = doc.page.width;
        let y = drawHalogateHeader(doc, pageWidth, 30, { scale: 0.8 });

        doc
          .fillColor(HALOGATE_COLORS.lightGray)
          .fontSize(10)
          .font("Helvetica")
          .text(branding.displayName, 50, y, { align: "center", width: pageWidth - 100 });
        y += 30;

        doc
          .fillColor(HALOGATE_COLORS.deepNavy)
          .fontSize(18)
          .font("Helvetica-Bold")
          .text("RCSA Control Assessment - Bulk Export", 50, y, { align: "center", width: pageWidth - 100 });
        y += 25;

        doc
          .fillColor(HALOGATE_COLORS.lightGray)
          .fontSize(10)
          .font("Helvetica")
          .text(`${controls.length} controls exported`, 50, y, { align: "center", width: pageWidth - 100 });
        y += 40;

        for (let i = 0; i < controls.length; i++) {
          const control = controls[i];
          const baseControl = rcsaTemplatesMap.get(control.baseControlId);
          if (!baseControl) continue;

          if (y > 700) {
            doc.addPage();
            y = 50;
          }

          const statement = (control.controlStatement as any) || baseControl.controlStatement;
          const scoring = (control.riskScoring as any) || baseControl.riskScoring;

          doc.rect(50, y, pageWidth - 100, 2).fill(HALOGATE_COLORS.accentGold);
          y += 10;

          doc
            .fillColor(HALOGATE_COLORS.deepNavy)
            .fontSize(12)
            .font("Helvetica-Bold")
            .text(`${i + 1}. ${baseControl.controlId}`, 50, y);
          y += 18;

          doc
            .fillColor("#333333")
            .fontSize(10)
            .font("Helvetica-Bold")
            .text(baseControl.title, 50, y, { width: pageWidth - 100 });
          y += 20;

          doc
            .fontSize(9)
            .font("Helvetica")
            .fillColor("#666666")
            .text(`Framework: ${baseControl.framework} | Category: ${baseControl.category} | Priority: ${baseControl.priority}`, 50, y);
          y += 18;

          doc
            .font("Helvetica-Bold")
            .fillColor("#333333")
            .text("Control Statement:", 50, y);
          y += 14;
          doc
            .font("Helvetica")
            .fillColor("#444444")
            .text(`Who: ${statement.who}`, 60, y, { width: pageWidth - 120 });
          y += doc.heightOfString(`Who: ${statement.who}`, { width: pageWidth - 120 }) + 4;
          doc.text(`What: ${statement.what}`, 60, y, { width: pageWidth - 120 });
          y += doc.heightOfString(`What: ${statement.what}`, { width: pageWidth - 120 }) + 4;
          doc.text(`When: ${statement.when}`, 60, y, { width: pageWidth - 120 });
          y += doc.heightOfString(`When: ${statement.when}`, { width: pageWidth - 120 }) + 4;

          const inherentRisk = scoring.inherentLikelihood * scoring.inherentImpact;
          const residualRisk = scoring.residualLikelihood * scoring.residualImpact;
          doc
            .font("Helvetica-Bold")
            .fillColor("#333333")
            .text(`Risk Scoring: Inherent Risk: ${inherentRisk} | Residual Risk: ${residualRisk}`, 50, y);
          y += 18;

          doc
            .fontSize(9)
            .fillColor("#888888")
            .font("Helvetica")
            .text(`Implementation Status: ${control.implementationStatus || "not_started"}`, 50, y);
          y += 25;
        }

        doc.end();
      } else {
        const sections: any[] = [];
        const headerParagraphs = [
          new Paragraph({
            children: [
              new TextRun({
                text: HALOGATE_INFO.name.toUpperCase(),
                bold: true,
                size: 32,
                color: HALOGATE_COLORS.deepNavy.replace("#", ""),
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 100 },
          }),
          new Paragraph({
            children: [
              new TextRun({
                text: branding.displayName,
                size: 22,
                italics: true,
              }),
            ],
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 },
          }),
          new Paragraph({
            text: "RCSA Control Assessment - Bulk Export",
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 },
          }),
          new Paragraph({
            text: `${controls.length} controls exported`,
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
          }),
        ];

        const controlParagraphs: any[] = [];
        for (let i = 0; i < controls.length; i++) {
          const control = controls[i];
          const baseControl = rcsaTemplatesMap.get(control.baseControlId);
          if (!baseControl) continue;

          const statement = (control.controlStatement as any) || baseControl.controlStatement;
          const scoring = (control.riskScoring as any) || baseControl.riskScoring;
          const inherentRisk = scoring.inherentLikelihood * scoring.inherentImpact;
          const residualRisk = scoring.residualLikelihood * scoring.residualImpact;

          controlParagraphs.push(
            new Paragraph({
              children: [
                new TextRun({
                  text: `${i + 1}. ${baseControl.controlId} - ${baseControl.title}`,
                  bold: true,
                  size: 24,
                }),
              ],
              spacing: { before: 300, after: 100 },
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "Framework: ", bold: true }),
                new TextRun({ text: `${baseControl.framework} | ` }),
                new TextRun({ text: "Category: ", bold: true }),
                new TextRun({ text: `${baseControl.category} | ` }),
                new TextRun({ text: "Priority: ", bold: true }),
                new TextRun({ text: baseControl.priority }),
              ],
              spacing: { after: 100 },
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "Who: ", bold: true }),
                new TextRun({ text: statement.who }),
              ],
              spacing: { after: 50 },
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "What: ", bold: true }),
                new TextRun({ text: statement.what }),
              ],
              spacing: { after: 50 },
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "When: ", bold: true }),
                new TextRun({ text: statement.when }),
              ],
              spacing: { after: 50 },
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "Risk Scoring: ", bold: true }),
                new TextRun({ text: `Inherent: ${inherentRisk} | Residual: ${residualRisk}` }),
              ],
              spacing: { after: 50 },
            }),
            new Paragraph({
              children: [
                new TextRun({ text: "Implementation Status: ", bold: true }),
                new TextRun({ text: control.implementationStatus || "not_started" }),
              ],
              spacing: { after: 200 },
            })
          );
        }

        const docxDoc = new Document({
          sections: [
            {
              children: [...headerParagraphs, ...controlParagraphs],
            },
          ],
        });

        const buffer = await Packer.toBuffer(docxDoc);
        res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
        res.setHeader("Content-Disposition", `attachment; filename="rcsa-controls-bulk-export.docx"`);
        res.send(buffer);
      }
    } catch (error) {
      logger.error("Error generating bulk export", { error });
      res.status(500).json({ error: "Failed to generate bulk export" });
    }
  })
);

router.post(
  "/orgs/:orgProfileId/rcsa-controls/bulk-export",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { orgProfileId } = req.params;
      const userId = (req as any).user?.id || "system";

      const parsed = bulkExportSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Invalid request body", details: parsed.error.errors });
      }

      const { controlIds, exportType } = parsed.data;

      const [exportJob] = await db
        .insert(rcsaExports)
        .values({
          orgProfileId,
          exportType,
          controlIds,
          status: "pending",
          createdBy: userId,
        })
        .returning();

      setTimeout(async () => {
        try {
          await db
            .update(rcsaExports)
            .set({
              status: "completed",
              completedAt: new Date(),
              filename: `rcsa-controls-${exportJob.id}.${exportType}`,
            })
            .where(eq(rcsaExports.id, exportJob.id));
          
          emitPlatformEvent(PLATFORM_EVENTS.RCSA_CONTROL_EXPORTED, orgProfileId, {
            exportType,
            exportCount: controlIds.length,
            exportId: exportJob.id,
          });
        } catch (err) {
          await db
            .update(rcsaExports)
            .set({ status: "failed" })
            .where(eq(rcsaExports.id, exportJob.id));
        }
      }, 2000);

      res.status(202).json({
        exportId: exportJob.id,
        status: "pending",
        message: "Export job queued successfully",
      });
    } catch (error) {
      logger.error("Error creating bulk export", { error });
      res.status(500).json({ error: "Failed to create bulk export" });
    }
  })
);

router.get(
  "/orgs/:orgProfileId/rcsa-exports/:exportId",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { orgProfileId, exportId } = req.params;

      const [exportJob] = await db
        .select()
        .from(rcsaExports)
        .where(
          and(
            eq(rcsaExports.id, exportId),
            eq(rcsaExports.orgProfileId, orgProfileId)
          )
        );

      if (!exportJob) {
        return res.status(404).json({ error: "Export job not found" });
      }

      res.json({
        id: exportJob.id,
        status: exportJob.status,
        exportType: exportJob.exportType,
        controlIds: exportJob.controlIds,
        filename: exportJob.filename,
        createdAt: exportJob.createdAt,
        completedAt: exportJob.completedAt,
      });
    } catch (error) {
      logger.error("Error fetching export status", { error });
      res.status(500).json({ error: "Failed to fetch export status" });
    }
  })
);

async function getOrgBranding(orgProfileId: string) {
  const [config] = await db
    .select()
    .from(trustCenterConfigs)
    .where(eq(trustCenterConfigs.orgProfileId, orgProfileId));

  return config
    ? {
        displayName: config.displayName || "Organization",
        logoUrl: config.logoUrl,
        primaryColor: config.primaryColor || HALOGATE_COLORS.deepNavy,
      }
    : {
        displayName: "Organization",
        logoUrl: null,
        primaryColor: HALOGATE_COLORS.deepNavy,
      };
}

router.get(
  "/orgs/:orgProfileId/rcsa-controls/:id/export/pdf",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { orgProfileId, id } = req.params;

      const [control] = await db
        .select()
        .from(organizationRcsaControls)
        .where(
          and(
            eq(organizationRcsaControls.id, id),
            eq(organizationRcsaControls.orgProfileId, orgProfileId)
          )
        );

      if (!control) {
        return res.status(404).json({ error: "Organization RCSA control not found" });
      }

      const baseControl = rcsaTemplatesMap.get(control.baseControlId);
      if (!baseControl) {
        return res.status(404).json({ error: "Base control template not found" });
      }

      const branding = await getOrgBranding(orgProfileId);

      const doc = new PDFDocument({
        size: "A4",
        margins: { top: 50, bottom: 50, left: 50, right: 50 },
      });

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="rcsa-control-${control.baseControlId}.pdf"`
      );

      doc.pipe(res);

      const pageWidth = doc.page.width;
      let y = drawHalogateHeader(doc, pageWidth, 30, { scale: 0.8 });

      doc
        .fillColor(HALOGATE_COLORS.lightGray)
        .fontSize(10)
        .font("Helvetica")
        .text(branding.displayName, 50, y, { align: "center", width: pageWidth - 100 });
      y += 30;

      doc
        .fillColor(HALOGATE_COLORS.deepNavy)
        .fontSize(16)
        .font("Helvetica-Bold")
        .text("RCSA Control Assessment", 50, y, { align: "center", width: pageWidth - 100 });
      y += 35;

      doc
        .fillColor(HALOGATE_COLORS.deepNavy)
        .fontSize(12)
        .font("Helvetica-Bold")
        .text("Control ID:", 50, y);
      doc
        .fillColor("#333333")
        .font("Helvetica")
        .text(baseControl.controlId, 150, y);
      y += 20;

      doc.font("Helvetica-Bold").text("Framework:", 50, y);
      doc.font("Helvetica").text(baseControl.framework, 150, y);
      y += 20;

      doc.font("Helvetica-Bold").text("Category:", 50, y);
      doc.font("Helvetica").text(baseControl.category, 150, y);
      y += 20;

      doc.font("Helvetica-Bold").text("Title:", 50, y);
      doc.font("Helvetica").text(baseControl.title, 150, y, { width: pageWidth - 200 });
      y += 40;

      doc
        .fillColor(HALOGATE_COLORS.teal)
        .fontSize(14)
        .font("Helvetica-Bold")
        .text("Control Statement", 50, y);
      y += 25;

      const statement = control.controlStatement || baseControl.controlStatement;

      doc
        .fillColor(HALOGATE_COLORS.deepNavy)
        .fontSize(11)
        .font("Helvetica-Bold")
        .text("Who:", 50, y);
      doc.font("Helvetica").text(statement.who, 100, y, { width: pageWidth - 150 });
      y += doc.heightOfString(statement.who, { width: pageWidth - 150 }) + 15;

      doc.font("Helvetica-Bold").text("What:", 50, y);
      doc.font("Helvetica").text(statement.what, 100, y, { width: pageWidth - 150 });
      y += doc.heightOfString(statement.what, { width: pageWidth - 150 }) + 15;

      doc.font("Helvetica-Bold").text("When:", 50, y);
      doc.font("Helvetica").text(statement.when, 100, y, { width: pageWidth - 150 });
      y += doc.heightOfString(statement.when, { width: pageWidth - 150 }) + 15;

      doc.font("Helvetica-Bold").text("How:", 50, y);
      doc.font("Helvetica").text(statement.how, 100, y, { width: pageWidth - 150 });
      y += doc.heightOfString(statement.how, { width: pageWidth - 150 }) + 25;

      doc
        .fillColor(HALOGATE_COLORS.teal)
        .fontSize(14)
        .font("Helvetica-Bold")
        .text("Risk Scoring", 50, y);
      y += 25;

      const scoring = control.riskScoring || baseControl.riskScoring;

      doc.fillColor(HALOGATE_COLORS.deepNavy).fontSize(10).font("Helvetica");

      const scoreData = [
        ["Inherent Likelihood", String(scoring.inherentLikelihood)],
        ["Inherent Impact", String(scoring.inherentImpact)],
        ["Control Effectiveness", String(scoring.controlEffectiveness)],
        ["Residual Likelihood", String(scoring.residualLikelihood)],
        ["Residual Impact", String(scoring.residualImpact)],
      ];

      scoreData.forEach(([label, value]) => {
        doc.font("Helvetica-Bold").text(label + ":", 50, y, { continued: true });
        doc.font("Helvetica").text(" " + value + "/5");
        y += 18;
      });

      const inherentRisk = scoring.inherentLikelihood * scoring.inherentImpact;
      const residualRisk = scoring.residualLikelihood * scoring.residualImpact;

      y += 10;
      doc.font("Helvetica-Bold").text(`Inherent Risk Score: ${inherentRisk}/25`, 50, y);
      y += 18;
      doc.text(`Residual Risk Score: ${residualRisk}/25`, 50, y);
      y += 30;

      if (y > doc.page.height - 200) {
        doc.addPage();
        y = 50;
      }

      doc
        .fillColor(HALOGATE_COLORS.teal)
        .fontSize(14)
        .font("Helvetica-Bold")
        .text("Test Procedures", 50, y);
      y += 25;

      doc.fillColor(HALOGATE_COLORS.deepNavy).fontSize(10).font("Helvetica");

      const procedures = control.testProcedures || baseControl.testProcedures.map((tp) => tp.description);

      procedures.forEach((procedure, index) => {
        const text = `${index + 1}. ${typeof procedure === "string" ? procedure : procedure}`;
        doc.text(text, 50, y, { width: pageWidth - 100 });
        y += doc.heightOfString(text, { width: pageWidth - 100 }) + 8;
      });

      y += 20;

      doc
        .fillColor(HALOGATE_COLORS.teal)
        .fontSize(14)
        .font("Helvetica-Bold")
        .text("Implementation Details", 50, y);
      y += 25;

      doc.fillColor(HALOGATE_COLORS.deepNavy).fontSize(10);
      doc.font("Helvetica-Bold").text("Status:", 50, y);
      doc.font("Helvetica").text(control.implementationStatus || "Not Started", 120, y);
      y += 18;

      doc.font("Helvetica-Bold").text("Owner:", 50, y);
      doc.font("Helvetica").text(control.controlOwner || baseControl.controlOwner, 120, y);
      y += 18;

      doc.font("Helvetica-Bold").text("Frequency:", 50, y);
      doc.font("Helvetica").text(control.frequency || baseControl.frequency, 120, y);
      y += 30;

      doc
        .strokeColor(HALOGATE_COLORS.teal)
        .lineWidth(1)
        .moveTo(50, doc.page.height - 60)
        .lineTo(pageWidth - 50, doc.page.height - 60)
        .stroke();

      doc
        .fillColor(HALOGATE_COLORS.lightGray)
        .fontSize(8)
        .text(
          `Generated by ${HALOGATE_INFO.name} | ${new Date().toLocaleDateString()}`,
          50,
          doc.page.height - 45,
          { align: "center", width: pageWidth - 100 }
        );

      doc.end();
    } catch (error) {
      logger.error("Error generating PDF", { error });
      res.status(500).json({ error: "Failed to generate PDF" });
    }
  })
);

router.get(
  "/orgs/:orgProfileId/rcsa-controls/:id/export/docx",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const { orgProfileId, id } = req.params;

      const [control] = await db
        .select()
        .from(organizationRcsaControls)
        .where(
          and(
            eq(organizationRcsaControls.id, id),
            eq(organizationRcsaControls.orgProfileId, orgProfileId)
          )
        );

      if (!control) {
        return res.status(404).json({ error: "Organization RCSA control not found" });
      }

      const baseControl = rcsaTemplatesMap.get(control.baseControlId);
      if (!baseControl) {
        return res.status(404).json({ error: "Base control template not found" });
      }

      const branding = await getOrgBranding(orgProfileId);
      const statement = control.controlStatement || baseControl.controlStatement;
      const scoring = control.riskScoring || baseControl.riskScoring;
      const procedures = control.testProcedures || baseControl.testProcedures.map((tp) => tp.description);

      const inherentRisk = scoring.inherentLikelihood * scoring.inherentImpact;
      const residualRisk = scoring.residualLikelihood * scoring.residualImpact;

      const doc = new Document({
        sections: [
          {
            children: [
              new Paragraph({
                children: [
                  new TextRun({
                    text: HALOGATE_INFO.name.toUpperCase(),
                    bold: true,
                    size: 32,
                    color: HALOGATE_COLORS.deepNavy.replace("#", ""),
                  }),
                ],
                alignment: AlignmentType.CENTER,
                spacing: { after: 100 },
              }),
              new Paragraph({
                children: [
                  new TextRun({
                    text: HALOGATE_INFO.tagline,
                    size: 20,
                    color: HALOGATE_COLORS.lightGray.replace("#", ""),
                  }),
                ],
                alignment: AlignmentType.CENTER,
                spacing: { after: 200 },
              }),
              new Paragraph({
                children: [
                  new TextRun({
                    text: branding.displayName,
                    size: 22,
                    italics: true,
                  }),
                ],
                alignment: AlignmentType.CENTER,
                spacing: { after: 400 },
              }),
              new Paragraph({
                text: "RCSA Control Assessment",
                heading: HeadingLevel.HEADING_1,
                alignment: AlignmentType.CENTER,
                spacing: { after: 400 },
              }),

              new Paragraph({
                text: "Control Information",
                heading: HeadingLevel.HEADING_2,
                spacing: { before: 200, after: 200 },
              }),
              new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: [
                  new TableRow({
                    children: [
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: "Control ID", bold: true })] })],
                        width: { size: 30, type: WidthType.PERCENTAGE },
                      }),
                      new TableCell({
                        children: [new Paragraph(baseControl.controlId)],
                        width: { size: 70, type: WidthType.PERCENTAGE },
                      }),
                    ],
                  }),
                  new TableRow({
                    children: [
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: "Framework", bold: true })] })],
                      }),
                      new TableCell({
                        children: [new Paragraph(baseControl.framework)],
                      }),
                    ],
                  }),
                  new TableRow({
                    children: [
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: "Category", bold: true })] })],
                      }),
                      new TableCell({
                        children: [new Paragraph(baseControl.category)],
                      }),
                    ],
                  }),
                  new TableRow({
                    children: [
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: "Title", bold: true })] })],
                      }),
                      new TableCell({
                        children: [new Paragraph(baseControl.title)],
                      }),
                    ],
                  }),
                  new TableRow({
                    children: [
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: "Priority", bold: true })] })],
                      }),
                      new TableCell({
                        children: [new Paragraph(baseControl.priority.toUpperCase())],
                      }),
                    ],
                  }),
                  new TableRow({
                    children: [
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: "Control Type", bold: true })] })],
                      }),
                      new TableCell({
                        children: [new Paragraph(baseControl.controlType)],
                      }),
                    ],
                  }),
                ],
              }),

              new Paragraph({
                text: "Control Statement",
                heading: HeadingLevel.HEADING_2,
                spacing: { before: 400, after: 200 },
              }),
              new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: [
                  new TableRow({
                    children: [
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: "Who", bold: true })] })],
                        width: { size: 20, type: WidthType.PERCENTAGE },
                      }),
                      new TableCell({
                        children: [new Paragraph(statement.who)],
                        width: { size: 80, type: WidthType.PERCENTAGE },
                      }),
                    ],
                  }),
                  new TableRow({
                    children: [
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: "What", bold: true })] })],
                      }),
                      new TableCell({
                        children: [new Paragraph(statement.what)],
                      }),
                    ],
                  }),
                  new TableRow({
                    children: [
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: "When", bold: true })] })],
                      }),
                      new TableCell({
                        children: [new Paragraph(statement.when)],
                      }),
                    ],
                  }),
                  new TableRow({
                    children: [
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: "How", bold: true })] })],
                      }),
                      new TableCell({
                        children: [new Paragraph(statement.how)],
                      }),
                    ],
                  }),
                ],
              }),

              new Paragraph({
                text: "Evidence Requirements",
                heading: HeadingLevel.HEADING_3,
                spacing: { before: 300, after: 100 },
              }),
              ...statement.evidence.map(
                (ev, idx) =>
                  new Paragraph({
                    text: `${idx + 1}. ${ev}`,
                    spacing: { after: 50 },
                  })
              ),

              new Paragraph({
                text: "Risk Scoring",
                heading: HeadingLevel.HEADING_2,
                spacing: { before: 400, after: 200 },
              }),
              new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: [
                  new TableRow({
                    children: [
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: "Metric", bold: true })] })],
                        width: { size: 50, type: WidthType.PERCENTAGE },
                      }),
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: "Score", bold: true })] })],
                        width: { size: 50, type: WidthType.PERCENTAGE },
                      }),
                    ],
                  }),
                  new TableRow({
                    children: [
                      new TableCell({ children: [new Paragraph("Inherent Likelihood")] }),
                      new TableCell({ children: [new Paragraph(`${scoring.inherentLikelihood}/5`)] }),
                    ],
                  }),
                  new TableRow({
                    children: [
                      new TableCell({ children: [new Paragraph("Inherent Impact")] }),
                      new TableCell({ children: [new Paragraph(`${scoring.inherentImpact}/5`)] }),
                    ],
                  }),
                  new TableRow({
                    children: [
                      new TableCell({ children: [new Paragraph("Control Effectiveness")] }),
                      new TableCell({ children: [new Paragraph(`${scoring.controlEffectiveness}/5`)] }),
                    ],
                  }),
                  new TableRow({
                    children: [
                      new TableCell({ children: [new Paragraph("Residual Likelihood")] }),
                      new TableCell({ children: [new Paragraph(`${scoring.residualLikelihood}/5`)] }),
                    ],
                  }),
                  new TableRow({
                    children: [
                      new TableCell({ children: [new Paragraph("Residual Impact")] }),
                      new TableCell({ children: [new Paragraph(`${scoring.residualImpact}/5`)] }),
                    ],
                  }),
                  new TableRow({
                    children: [
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: "Inherent Risk Score", bold: true })] })],
                      }),
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: `${inherentRisk}/25`, bold: true })] })],
                      }),
                    ],
                  }),
                  new TableRow({
                    children: [
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: "Residual Risk Score", bold: true })] })],
                      }),
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: `${residualRisk}/25`, bold: true })] })],
                      }),
                    ],
                  }),
                ],
              }),

              new Paragraph({
                text: "Test Procedures",
                heading: HeadingLevel.HEADING_2,
                spacing: { before: 400, after: 200 },
              }),
              ...procedures.map(
                (proc, idx) =>
                  new Paragraph({
                    text: `${idx + 1}. ${typeof proc === "string" ? proc : proc}`,
                    spacing: { after: 100 },
                  })
              ),

              new Paragraph({
                text: "Implementation Details",
                heading: HeadingLevel.HEADING_2,
                spacing: { before: 400, after: 200 },
              }),
              new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: [
                  new TableRow({
                    children: [
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: "Status", bold: true })] })],
                        width: { size: 30, type: WidthType.PERCENTAGE },
                      }),
                      new TableCell({
                        children: [new Paragraph((control.implementationStatus || "not_started").replace(/_/g, " ").toUpperCase())],
                        width: { size: 70, type: WidthType.PERCENTAGE },
                      }),
                    ],
                  }),
                  new TableRow({
                    children: [
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: "Owner", bold: true })] })],
                      }),
                      new TableCell({
                        children: [new Paragraph(control.controlOwner || baseControl.controlOwner)],
                      }),
                    ],
                  }),
                  new TableRow({
                    children: [
                      new TableCell({
                        children: [new Paragraph({ children: [new TextRun({ text: "Frequency", bold: true })] })],
                      }),
                      new TableCell({
                        children: [new Paragraph(control.frequency || baseControl.frequency)],
                      }),
                    ],
                  }),
                ],
              }),

              new Paragraph({
                children: [
                  new TextRun({
                    text: `Generated by ${HALOGATE_INFO.name} | ${new Date().toLocaleDateString()}`,
                    size: 18,
                    color: HALOGATE_COLORS.lightGray.replace("#", ""),
                  }),
                ],
                alignment: AlignmentType.CENTER,
                spacing: { before: 600 },
              }),
            ],
          },
        ],
      });

      const buffer = await Packer.toBuffer(doc);

      res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="rcsa-control-${control.baseControlId}.docx"`
      );

      res.send(buffer);
    } catch (error) {
      logger.error("Error generating DOCX", { error });
      res.status(500).json({ error: "Failed to generate DOCX" });
    }
  })
);

export default router;
