/**
 * Audit Report Orchestrator Service
 *
 * Chains together:
 *   1. Framework control library (ALL_CONTROLS)
 *   2. Evidence package (auditEvidencePackagingService)
 *   3. Per-control narrative generation (narrativeGeneratorService)
 *   4. Corridor transferability credit (for cross-border / bidirectional reports)
 *   5. DOCX rendering via the docx package
 *
 * Produces a single downloadable audit report for any framework in the control
 * library: HIPAA, SOC 2, ISO 27001, GDPR, NIST-CSF, and all others in ALL_CONTROLS.
 *
 * For cross-border use: when `existingFrameworks` is provided (e.g. a Nigerian
 * company targeting GDPR), controls that are already satisfied by the org's
 * existing posture are credited rather than re-audited, producing a
 * dual-framework narrative ("how NDPA compliance satisfies GDPR Art. 30").
 */

import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  PageBreak,
  convertInchesToTwip,
} from "docx";
import { logger } from "../logger";
import { ALL_CONTROLS } from "../compliance-controls/index";
import type { ControlDefinition } from "../compliance-controls/types";
import { narrativeGeneratorService } from "./narrativeGeneratorService";
import { auditEvidencePackagingService } from "./auditEvidencePackagingService";
import {
  getCorridorRules,
  isMauritiusBridgeRecommended,
  type CorridorTransferability,
} from "../lib/corridorTransferability";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type ControlVerdict = "SATISFIED" | "PARTIAL" | "DEFICIENT" | "CREDITED";

export interface ControlVerdictRecord {
  controlId: string;
  controlName: string;
  domain: string;
  ref: string;
  verdict: ControlVerdict;
  confidence: number;
  narrativeText: string;
  evidenceHashes: string[];
  creditedFrom?: string;
  creditNote?: string;
}

export interface AuditReportResult {
  reportId: string;
  orgProfileId: string;
  frameworkId: string;
  existingFrameworks?: string[];
  generatedAt: string;
  verdicts: ControlVerdictRecord[];
  overallScore: number;
  satisfiedCount: number;
  partialCount: number;
  deficientCount: number;
  creditedCount: number;
  totalControls: number;
  merkleRoot?: string;
  mauritiusBridgeRecommended?: boolean;
}

export interface AuditReportRequest {
  orgProfileId: string;
  frameworkId: string;
  existingFrameworks?: string[];
  /** Maximum number of controls to run through LLM narrative generation.
   *  Remaining controls get a scorecard-derived verdict. Default: 20 */
  maxNarratives?: number;
  requestedBy?: string;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const BRAND_COLOR = "1a56db";
const SATISFIED_COLOR = "16a34a";
const PARTIAL_COLOR = "d97706";
const DEFICIENT_COLOR = "dc2626";
const CREDITED_COLOR = "0ea5e9";

function verdictColor(v: ControlVerdict): string {
  switch (v) {
    case "SATISFIED":
      return SATISFIED_COLOR;
    case "PARTIAL":
      return PARTIAL_COLOR;
    case "DEFICIENT":
      return DEFICIENT_COLOR;
    case "CREDITED":
      return CREDITED_COLOR;
  }
}

function verdictLabel(v: ControlVerdict): string {
  switch (v) {
    case "SATISFIED":
      return "SATISFIED";
    case "PARTIAL":
      return "PARTIAL";
    case "DEFICIENT":
      return "DEFICIENT";
    case "CREDITED":
      return "CREDITED (from existing framework)";
  }
}

/** Derive a verdict from the evidence scorecard without an LLM call. */
function scorecardVerdict(
  score: number,
): Omit<ControlVerdictRecord, "controlId" | "controlName" | "domain" | "ref" | "evidenceHashes"> {
  if (score >= 80) {
    return {
      verdict: "SATISFIED",
      confidence: 0.7,
      narrativeText: `Compliance scorecard indicates ${score}% coverage, satisfying this control.`,
    };
  } else if (score >= 55) {
    return {
      verdict: "PARTIAL",
      confidence: 0.6,
      narrativeText: `Compliance scorecard indicates ${score}% coverage. Some evidence gaps remain.`,
    };
  } else {
    return {
      verdict: "DEFICIENT",
      confidence: 0.7,
      narrativeText: `Compliance scorecard indicates only ${score}% coverage. Remediation required.`,
    };
  }
}

// ---------------------------------------------------------------------------
// Core orchestration
// ---------------------------------------------------------------------------

class AuditReportOrchestratorService {
  async generateReport(req: AuditReportRequest): Promise<AuditReportResult> {
    const {
      orgProfileId,
      frameworkId,
      existingFrameworks = [],
      maxNarratives = 20,
      requestedBy = "system",
    } = req;

    const reportId = `AR-${orgProfileId}-${frameworkId}-${Date.now()}`;
    const generatedAt = new Date().toISOString();

    logger.info(`[AuditOrchestrator] Generating report ${reportId} for framework ${frameworkId}`);

    // 1. Load controls
    const controls = (ALL_CONTROLS[frameworkId] as unknown as ControlDefinition[]) ?? [];
    if (controls.length === 0) {
      throw new Error(`No controls found for framework: ${frameworkId}`);
    }

    // 2. Resolve corridor transferability
    const corridors: CorridorTransferability[] = [];
    if (existingFrameworks.length > 0) {
      const rule = getCorridorRules(existingFrameworks, frameworkId);
      if (rule) corridors.push(rule);
    }
    const mauritiusBridge = isMauritiusBridgeRecommended(existingFrameworks, [frameworkId]);

    // 3. Fetch evidence package
    let evidencePackage: Awaited<
      ReturnType<typeof auditEvidencePackagingService.generatePackage>
    > | null = null;
    try {
      evidencePackage = await auditEvidencePackagingService.generatePackage(
        Number(orgProfileId),
        requestedBy,
        "audit_report",
        [frameworkId],
      );
    } catch (err: any) {
      logger.warn(
        `[AuditOrchestrator] Evidence package failed, continuing with scorecard defaults: ${err?.message}`,
      );
    }

    const frameworkScore =
      evidencePackage?.complianceScorecard?.frameworkScores?.[frameworkId] ??
      evidencePackage?.complianceScorecard?.overallReadiness ??
      50;
    const merkleRoot = evidencePackage?.cryptographicAttestation?.merkleRoot;

    // 4. Classify controls: credited vs needs-audit
    const creditedControls = new Map<string, { from: string; note: string }>();
    for (const control of controls) {
      const titleLower = control.name.toLowerCase();
      for (const corridor of corridors) {
        for (const rule of corridor.sharedControls) {
          if (titleLower.includes(rule.pattern.toLowerCase())) {
            const from =
              corridor.sourceFrameworks
                .filter((sf) => existingFrameworks.includes(sf))
                .join(", ") || corridor.sourceFrameworks[0];
            creditedControls.set(control.id, { from, note: rule.note });
            break;
          }
        }
      }
    }

    const needsAudit = controls.filter((c) => !creditedControls.has(c.id));
    const criticalControls = needsAudit.filter(
      (c) => (c as any).priority === "critical" || c.category === "technical",
    );

    // Controls that will receive LLM narratives (bounded by maxNarratives)
    const narrativeTargets = criticalControls.slice(0, maxNarratives);
    const narrativeTargetIds = new Set(narrativeTargets.map((c) => c.id));

    // 5. Generate verdicts
    const verdicts: ControlVerdictRecord[] = [];

    for (const control of controls) {
      // Credited from existing framework
      if (creditedControls.has(control.id)) {
        const credit = creditedControls.get(control.id)!;
        verdicts.push({
          controlId: control.id,
          controlName: control.name,
          domain: control.domain ?? "",
          ref: (control as any).ref ?? "",
          verdict: "CREDITED",
          confidence: 0.85,
          narrativeText: `This control is satisfied via existing ${credit.from} compliance. ${credit.note}`,
          evidenceHashes: [],
          creditedFrom: credit.from,
          creditNote: credit.note,
        });
        continue;
      }

      // LLM narrative for critical controls
      if (narrativeTargetIds.has(control.id)) {
        try {
          const narrative = await narrativeGeneratorService.generateNarrative({
            orgProfileId,
            frameworkRequirement: control.description,
            regulationReference: `${frameworkId}: ${control.name} (${(control as any).ref ?? control.id})`,
            evidenceHashes: evidencePackage?.cryptographicAttestation
              ? [evidencePackage.cryptographicAttestation.merkleRoot]
              : [],
            impactData: {
              domain: control.domain,
              category: control.category,
              frameworkScore,
            },
          });
          if (narrative) {
            verdicts.push({
              controlId: control.id,
              controlName: control.name,
              domain: control.domain ?? "",
              ref: (control as any).ref ?? "",
              verdict: narrative.conclusion,
              confidence: narrative.confidence,
              narrativeText: narrative.narrativeText,
              evidenceHashes: narrative.chainOfProof,
            });
            continue;
          }
        } catch (err: any) {
          logger.warn(`[AuditOrchestrator] Narrative failed for ${control.id}: ${err?.message}`);
        }
      }

      // Scorecard-derived verdict (remaining controls)
      const derived = scorecardVerdict(frameworkScore);
      verdicts.push({
        controlId: control.id,
        controlName: control.name,
        domain: control.domain ?? "",
        ref: (control as any).ref ?? "",
        evidenceHashes: [],
        ...derived,
      });
    }

    // 6. Aggregate scores
    const satisfiedCount = verdicts.filter((v) => v.verdict === "SATISFIED").length;
    const partialCount = verdicts.filter((v) => v.verdict === "PARTIAL").length;
    const deficientCount = verdicts.filter((v) => v.verdict === "DEFICIENT").length;
    const creditedCount = verdicts.filter((v) => v.verdict === "CREDITED").length;
    const auditedCount = satisfiedCount + partialCount + deficientCount;
    const overallScore =
      auditedCount > 0
        ? Math.round(
            ((satisfiedCount + creditedCount * 0.9 + partialCount * 0.5) / verdicts.length) * 100,
          )
        : 0;

    logger.info(
      `[AuditOrchestrator] Report ${reportId} complete. ` +
        `Score=${overallScore}% S=${satisfiedCount} P=${partialCount} D=${deficientCount} Credited=${creditedCount}`,
    );

    return {
      reportId,
      orgProfileId,
      frameworkId,
      ...(existingFrameworks.length ? { existingFrameworks } : {}),
      generatedAt,
      verdicts,
      overallScore,
      satisfiedCount,
      partialCount,
      deficientCount,
      creditedCount,
      totalControls: controls.length,
      ...(merkleRoot ? { merkleRoot } : {}),
      ...(mauritiusBridge ? { mauritiusBridgeRecommended: true } : {}),
    };
  }

  // ---------------------------------------------------------------------------
  // DOCX renderer
  // ---------------------------------------------------------------------------

  async renderReportDocx(report: AuditReportResult, orgName: string): Promise<Buffer> {
    const today = new Date(report.generatedAt).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    const children: Paragraph[] = [];

    // Cover page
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
        children: [
          new TextRun({
            text: `${report.frameworkId} Compliance Audit Report`,
            bold: true,
            size: 56,
            font: "Calibri",
          }),
        ],
        alignment: AlignmentType.CENTER,
        spacing: { after: 480 },
      }),
      new Paragraph({
        children: [
          new TextRun({ text: `Report ID: ${report.reportId}`, size: 22, color: "666666" }),
        ],
        alignment: AlignmentType.CENTER,
        spacing: { after: 80 },
      }),
      new Paragraph({
        children: [new TextRun({ text: `Generated: ${today}`, size: 22, color: "666666" })],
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
        spacing: { after: 360 },
      }),
      new Paragraph({
        children: [
          new TextRun({ text: "Overall Compliance Score: ", bold: true }),
          new TextRun({
            text: `${report.overallScore}%`,
            bold: true,
            color:
              report.overallScore >= 75
                ? SATISFIED_COLOR
                : report.overallScore >= 55
                  ? PARTIAL_COLOR
                  : DEFICIENT_COLOR,
            size: 32,
          }),
        ],
        spacing: { after: 240 },
      }),
      new Paragraph({
        children: [new TextRun({ text: "Verdict breakdown:", bold: true })],
        spacing: { after: 120 },
      }),
    );

    const summary = [
      { label: "SATISFIED", count: report.satisfiedCount, color: SATISFIED_COLOR },
      { label: "PARTIAL", count: report.partialCount, color: PARTIAL_COLOR },
      { label: "DEFICIENT", count: report.deficientCount, color: DEFICIENT_COLOR },
      {
        label: "CREDITED (existing frameworks)",
        count: report.creditedCount,
        color: CREDITED_COLOR,
      },
    ];
    for (const { label, count, color } of summary) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: `  ${label}: `, color, bold: true }),
            new TextRun({ text: String(count) }),
          ],
          spacing: { after: 80 },
        }),
      );
    }

    if (report.existingFrameworks?.length) {
      children.push(
        new Paragraph({ spacing: { after: 240 } }),
        new Paragraph({
          children: [
            new TextRun({ text: "Existing compliance posture credited: ", bold: true }),
            new TextRun({ text: report.existingFrameworks.join(", ") }),
          ],
          spacing: { after: 120 },
        }),
      );
    }

    if (report.mauritiusBridgeRecommended) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: "Mauritius Bridge Recommended: ", bold: true, color: BRAND_COLOR }),
            new TextRun({
              text: "VAITOS framework (82% EU overlap, GDPR adequacy status) significantly shortens your path to EU compliance.",
            }),
          ],
          spacing: { after: 120 },
        }),
      );
    }

    if (report.merkleRoot) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: "Evidence Merkle Root: ", bold: true }),
            new TextRun({
              text: report.merkleRoot,
              font: "Courier New",
              size: 18,
              color: "444444",
            }),
          ],
          spacing: { after: 480 },
        }),
      );
    }

    children.push(new Paragraph({ children: [new PageBreak()] }));

    // Per-domain control verdicts
    const byDomain = report.verdicts.reduce(
      (acc, v) => {
        const d = v.domain || "General";
        if (!acc[d]) acc[d] = [];
        acc[d].push(v);
        return acc;
      },
      {} as Record<string, ControlVerdictRecord[]>,
    );

    children.push(
      new Paragraph({
        text: "Control Verdicts by Domain",
        heading: HeadingLevel.HEADING_1,
        spacing: { after: 360 },
      }),
    );

    for (const [domain, domainVerdicts] of Object.entries(byDomain)) {
      children.push(
        new Paragraph({
          text: domain,
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 480, after: 240 },
        }),
      );
      for (const v of domainVerdicts) {
        children.push(
          new Paragraph({
            children: [
              new TextRun({
                text: `[${verdictLabel(v.verdict)}]  `,
                bold: true,
                color: verdictColor(v.verdict),
              }),
              new TextRun({ text: v.controlName, bold: true }),
              ...(v.ref ? [new TextRun({ text: `  ${v.ref}`, size: 18, color: "888888" })] : []),
            ],
            spacing: { before: 240, after: 80 },
            indent: { left: convertInchesToTwip(0.2) },
          }),
          new Paragraph({
            children: [new TextRun({ text: v.narrativeText, size: 20, color: "333333" })],
            spacing: { after: 80 },
            indent: { left: convertInchesToTwip(0.4) },
          }),
          ...(v.creditNote
            ? [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: `Transfer credit: ${v.creditNote}`,
                      size: 18,
                      italics: true,
                      color: CREDITED_COLOR,
                    }),
                  ],
                  spacing: { after: 80 },
                  indent: { left: convertInchesToTwip(0.4) },
                }),
              ]
            : []),
          new Paragraph({
            children: [
              new TextRun({
                text: `Confidence: ${Math.round(v.confidence * 100)}%`,
                size: 18,
                color: "888888",
              }),
              ...(v.evidenceHashes.length
                ? [
                    new TextRun({
                      text: `  |  Evidence: ${v.evidenceHashes.slice(0, 2).join(", ")}${v.evidenceHashes.length > 2 ? "…" : ""}`,
                      size: 18,
                      color: "aaaaaa",
                    }),
                  ]
                : []),
            ],
            spacing: { after: 200 },
            indent: { left: convertInchesToTwip(0.4) },
          }),
        );
      }
    }

    // Appendix
    children.push(
      new Paragraph({ children: [new PageBreak()] }),
      new Paragraph({
        text: "Appendix — Report Metadata",
        heading: HeadingLevel.HEADING_1,
        spacing: { after: 360 },
      }),
      new Paragraph({
        children: [
          new TextRun({ text: "Total controls audited: ", bold: true }),
          new TextRun({ text: String(report.totalControls) }),
        ],
        spacing: { after: 80 },
      }),
      new Paragraph({
        children: [
          new TextRun({ text: "Framework: ", bold: true }),
          new TextRun({ text: report.frameworkId }),
        ],
        spacing: { after: 80 },
      }),
      new Paragraph({
        children: [
          new TextRun({ text: "Organisation ID: ", bold: true }),
          new TextRun({ text: report.orgProfileId }),
        ],
        spacing: { after: 80 },
      }),
      new Paragraph({
        children: [
          new TextRun({ text: "Report generated: ", bold: true }),
          new TextRun({ text: report.generatedAt }),
        ],
        spacing: { after: 80 },
      }),
    );

    if (report.merkleRoot) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({ text: "Cryptographic integrity: ", bold: true }),
            new TextRun({ text: report.merkleRoot, font: "Courier New", size: 18 }),
          ],
          spacing: { after: 80 },
        }),
      );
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
}

export const auditReportOrchestratorService = new AuditReportOrchestratorService();
