/**
 * Comprehensive Program Routes
 *
 * API endpoints for generating and managing comprehensive compliance programs.
 * Supports both template mode (blockchain/Web3 use cases) and framework-driven
 * mode (HIPAA, SOC2, ISO27001, GDPR, NIST-CSF) with optional bidirectional
 * gap-closure when existingFrameworks are supplied.
 */

import type { Express, Request, Response } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { logger } from "../logger";
import {
  generateComprehensiveProgram,
  getProgramPreview,
  exportProgramToCSV,
  exportProgramToJSON,
  calculateComplianceHealth,
  getNextRecommendedActions,
  type QuestionnaireResponses,
  type GeneratedProgram,
} from "../services/comprehensiveProgramGenerator";
import { asyncHandler } from "../asyncHandler";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  PageBreak,
  TabStopType,
  TabStopPosition,
  BorderStyle,
  convertInchesToTwip,
  Table,
  TableRow,
  TableCell,
  WidthType,
  ShadingType,
} from "docx";
import type { ProgramItem } from "../documents/comprehensiveProgramTemplates";

// ---------------------------------------------------------------------------
// DOCX builder
// ---------------------------------------------------------------------------

const BRAND_COLOR = "1a56db"; // Halogate blue
const CRITICAL_COLOR = "dc2626";
const HIGH_COLOR = "d97706";
const MEDIUM_COLOR = "16a34a";
const CREDITED_COLOR = "0ea5e9";

function priorityColor(p: ProgramItem["priority"]): string {
  return p === "critical" ? CRITICAL_COLOR : p === "high" ? HIGH_COLOR : MEDIUM_COLOR;
}

function transferBadge(item: ProgramItem): string {
  if (!item.transferabilityStatus) return "";
  switch (item.transferabilityStatus) {
    case "full":
      return ` [✓ Fully credited from ${item.creditedFrom ?? "existing framework"}]`;
    case "partial":
      return ` [~ Partially credited from ${item.creditedFrom ?? "existing framework"}]`;
    case "gap":
      return " [! New work required]";
  }
}

async function buildProgramDocx(program: GeneratedProgram, orgName: string): Promise<Buffer> {
  const today = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const children: Paragraph[] = [];

  // Cover
  children.push(
    new Paragraph({ spacing: { after: 2400 } }),
    new Paragraph({
      children: [
        new TextRun({ text: orgName, bold: true, size: 40, font: "Calibri", color: BRAND_COLOR }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 240 },
    }),
    new Paragraph({
      children: [new TextRun({ text: program.title, bold: true, size: 56, font: "Calibri" })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 480 },
    }),
    new Paragraph({
      children: [
        new TextRun({ text: `Generated: ${today}`, size: 24, font: "Calibri", color: "666666" }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 160 },
    }),
    new Paragraph({
      children: [
        new TextRun({ text: program.description, size: 24, font: "Calibri", color: "444444" }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { after: 2400 },
    }),
    new Paragraph({ children: [new PageBreak()] }),
  );

  // Executive summary
  children.push(
    new Paragraph({
      text: "Executive Summary",
      heading: HeadingLevel.HEADING_1,
      spacing: { after: 240 },
    }),
    new Paragraph({
      children: [
        new TextRun({ text: "Mode: ", bold: true }),
        new TextRun({
          text:
            program.mode === "gap-closure"
              ? "Gap-Closure (Bidirectional)"
              : program.mode === "framework-driven"
                ? "Framework-Driven"
                : "Template",
        }),
      ],
      spacing: { after: 120 },
    }),
  );

  if (program.targetFrameworks?.length) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: "Target frameworks: ", bold: true }),
          new TextRun({ text: program.targetFrameworks.join(", ") }),
        ],
        spacing: { after: 120 },
      }),
    );
  }

  if (program.existingFrameworks?.length) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: "Existing compliance posture: ", bold: true }),
          new TextRun({ text: program.existingFrameworks.join(", ") }),
        ],
        spacing: { after: 120 },
      }),
    );
  }

  if (program.corridorOverlapPercent !== undefined) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: "Cross-corridor overlap: ", bold: true }),
          new TextRun({
            text: `~${program.corridorOverlapPercent}% of controls already satisfied`,
          }),
        ],
        spacing: { after: 120 },
      }),
    );
  }

  if (program.mauritiusBridgeRecommended) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({ text: "Mauritius Bridge Recommended: ", bold: true, color: BRAND_COLOR }),
          new TextRun({
            text: "VAITOS framework (82% EU overlap, GDPR adequacy) significantly shortens your path to GDPR/MiCA compliance.",
          }),
        ],
        spacing: { after: 120 },
      }),
    );
  }

  children.push(
    new Paragraph({ spacing: { after: 120 } }),
    ...(["critical", "high", "medium"] as const).map(
      (p) =>
        new Paragraph({
          children: [
            new TextRun({
              text: `${p.charAt(0).toUpperCase() + p.slice(1)}: `,
              bold: true,
              color: priorityColor(p),
            }),
            new TextRun({ text: String(program.itemsByPriority[p]?.length ?? 0) + " items" }),
          ],
          spacing: { after: 80 },
        }),
    ),
    new Paragraph({
      children: [
        new TextRun({ text: "Estimated timeline: ", bold: true }),
        new TextRun({ text: `${program.estimatedTimelineWeeks} weeks` }),
      ],
      spacing: { after: 480 },
    }),
  );

  if (program.mode === "gap-closure" && program.creditedItems) {
    children.push(
      new Paragraph({
        children: [
          new TextRun({
            text: `Credited items (already satisfied): `,
            bold: true,
            color: CREDITED_COLOR,
          }),
          new TextRun({ text: String(program.creditedItems.length) }),
        ],
        spacing: { after: 80 },
      }),
      new Paragraph({
        children: [
          new TextRun({
            text: `Gap items (new work required): `,
            bold: true,
            color: CRITICAL_COLOR,
          }),
          new TextRun({ text: String(program.gapItems?.length ?? 0) }),
        ],
        spacing: { after: 480 },
      }),
    );
  }

  children.push(new Paragraph({ children: [new PageBreak()] }));

  // Phase roadmap
  children.push(
    new Paragraph({
      text: "Implementation Roadmap",
      heading: HeadingLevel.HEADING_1,
      spacing: { after: 360 },
    }),
  );

  const phases: Array<{ label: string; items: ProgramItem[] }> = [
    { label: "Phase 1 — Critical (Immediate)", items: program.roadmap.phase1_critical },
    { label: "Phase 2 — High (Short-term)", items: program.roadmap.phase2_high },
    { label: "Phase 3 — Medium (Ongoing)", items: program.roadmap.phase3_medium },
  ];

  for (const phase of phases) {
    if (phase.items.length === 0) continue;
    children.push(
      new Paragraph({
        text: phase.label,
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 480, after: 240 },
      }),
    );
    for (const item of phase.items) {
      const badge = transferBadge(item);
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: `• ${item.title}`,
              bold: true,
              color: priorityColor(item.priority),
            }),
            ...(badge
              ? [
                  new TextRun({
                    text: badge,
                    color:
                      item.transferabilityStatus === "full"
                        ? CREDITED_COLOR
                        : item.transferabilityStatus === "partial"
                          ? CREDITED_COLOR
                          : CRITICAL_COLOR,
                    size: 18,
                  }),
                ]
              : []),
          ],
          spacing: { before: 160, after: 60 },
          indent: { left: convertInchesToTwip(0.3) },
        }),
        new Paragraph({
          children: [new TextRun({ text: item.description, size: 20, color: "444444" })],
          spacing: { after: 60 },
          indent: { left: convertInchesToTwip(0.5) },
        }),
        new Paragraph({
          children: [
            new TextRun({ text: `Effort: ${item.estimatedEffort}`, size: 18, color: "666666" }),
            ...(item.controlRef
              ? [new TextRun({ text: `  |  ${item.controlRef}`, size: 18, color: "888888" })]
              : []),
            new TextRun({
              text: `  |  Frameworks: ${item.frameworks.join(", ")}`,
              size: 18,
              color: "888888",
            }),
          ],
          spacing: { after: 120 },
          indent: { left: convertInchesToTwip(0.5) },
        }),
        ...(item.transferabilityNote
          ? [
              new Paragraph({
                children: [
                  new TextRun({
                    text: `Transfer note: ${item.transferabilityNote}`,
                    size: 18,
                    italics: true,
                    color: "0ea5e9",
                  }),
                ],
                spacing: { after: 120 },
                indent: { left: convertInchesToTwip(0.5) },
              }),
            ]
          : []),
      );
    }
  }

  const doc = new Document({
    sections: [{ properties: {}, children }],
    styles: {
      paragraphStyles: [
        {
          id: "Heading1",
          name: "heading 1",
          run: { size: 36, bold: true, color: BRAND_COLOR, font: "Calibri" },
          paragraph: { spacing: { before: 480, after: 240 } },
        },
        {
          id: "Heading2",
          name: "heading 2",
          run: { size: 28, bold: true, color: "1e3a5f", font: "Calibri" },
          paragraph: { spacing: { before: 360, after: 160 } },
        },
      ],
    },
  });

  return Packer.toBuffer(doc);
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

export function registerComprehensiveProgramRoutes(app: Express) {
  app.post(
    "/api/comprehensive-program/generate",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const responses: QuestionnaireResponses = req.body;
        if (!responses.org_industry && !responses.frameworkIds?.length) {
          return res.status(400).json({ error: "Provide org_industry or frameworkIds" });
        }
        const program = generateComprehensiveProgram(responses);
        return res.json({ success: true, program });
      } catch (error) {
        logger.error("Error generating comprehensive program:", error);
        return res.status(500).json({
          error: "Failed to generate comprehensive program",
          details: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }),
  );

  app.post(
    "/api/comprehensive-program/preview",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { org_industry, additional_services, frameworkIds } = req.body;
        if (!org_industry && !frameworkIds?.length) {
          return res.status(400).json({ error: "Provide org_industry or frameworkIds" });
        }
        const preview = getProgramPreview(
          org_industry ?? "",
          additional_services ?? [],
          frameworkIds ?? [],
        );
        return res.json({ success: true, preview });
      } catch (error) {
        logger.error("Error generating program preview:", error);
        return res.status(500).json({
          error: "Failed to generate program preview",
          details: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }),
  );

  app.post(
    "/api/comprehensive-program/export",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { program, format } = req.body;
        if (!program) return res.status(400).json({ error: "Missing required field: program" });

        if (format === "csv") {
          const csv = exportProgramToCSV(program);
          res.setHeader("Content-Type", "text/csv");
          res.setHeader("Content-Disposition", 'attachment; filename="compliance-program.csv"');
          return res.send(csv);
        } else if (format === "json") {
          const json = exportProgramToJSON(program);
          res.setHeader("Content-Type", "application/json");
          res.setHeader("Content-Disposition", 'attachment; filename="compliance-program.json"');
          return res.send(json);
        } else {
          return res.status(400).json({ error: 'Invalid format. Must be "csv" or "json"' });
        }
      } catch (error) {
        logger.error("Error exporting program:", error);
        return res.status(500).json({
          error: "Failed to export program",
          details: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }),
  );

  /**
   * POST /api/comprehensive-program/export-docx
   * Generate and download a DOCX compliance program document.
   * Body: same as /generate plus optional `orgName` string.
   */
  app.post(
    "/api/comprehensive-program/export-docx",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { orgName, ...rest } = req.body as QuestionnaireResponses & { orgName?: string };
        if (!rest.org_industry && !rest.frameworkIds?.length) {
          return res.status(400).json({ error: "Provide org_industry or frameworkIds" });
        }
        const program = generateComprehensiveProgram(rest);
        const buffer = await buildProgramDocx(program, orgName ?? "Organization");
        const safeName = program.title.replace(/[^a-zA-Z0-9-]/g, "_").slice(0, 60);
        res.setHeader(
          "Content-Type",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        );
        res.setHeader("Content-Disposition", `attachment; filename="${safeName}.docx"`);
        return res.send(buffer);
      } catch (error) {
        logger.error("Error exporting program to DOCX:", error);
        return res.status(500).json({
          error: "Failed to export program to DOCX",
          details: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }),
  );

  app.post(
    "/api/comprehensive-program/health",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { program, completedItemIds } = req.body;
        if (!program) return res.status(400).json({ error: "Missing required field: program" });
        const health = calculateComplianceHealth(program, completedItemIds ?? []);
        return res.json({ success: true, health });
      } catch (error) {
        logger.error("Error calculating compliance health:", error);
        return res.status(500).json({
          error: "Failed to calculate compliance health",
          details: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }),
  );

  app.post(
    "/api/comprehensive-program/next-actions",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const { program, completedItemIds, limit } = req.body;
        if (!program) return res.status(400).json({ error: "Missing required field: program" });
        const nextActions = getNextRecommendedActions(program, completedItemIds ?? [], limit ?? 5);
        return res.json({ success: true, nextActions });
      } catch (error) {
        logger.error("Error getting next actions:", error);
        return res.status(500).json({
          error: "Failed to get next recommended actions",
          details: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }),
  );
}
