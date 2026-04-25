/**
 * Live Control-to-Evidence Gap Analysis
 *
 * Cross-references every compliance control against linked evidence to
 * identify controls that are missing supporting evidence. Returns a
 * real-time gap report grouped by framework and severity.
 */

import { Router, Request, Response } from "express";
import { db } from "../db";
import { complianceControls, evidenceItems, evidenceControlLinks } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { isAuthenticated } from "./shared/middleware";
import { asyncHandler } from "../asyncHandler";
import { sendSuccess, sendError } from "../services/responseHelpers";
import { logger } from "../logger";
import { RemediationAgent } from "../services/remediationAgent";

const router = Router();

/**
 * Trigger autonomous remediation for a specific gap
 */
router.post(
  "/remediate/:dbId",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return sendError(res, "Organization context required", 403);

      const controlDbId = req.params.dbId;
      const userId = (req as any).user?.id;

      const result = await RemediationAgent.proposeRemediation(controlDbId, orgProfileId, userId);

      if (!result) {
        return sendError(res, "Remediation agent failed to generate a plan.", 500);
      }

      return sendSuccess(res, {
        message: "Remediation plan generated successfully.",
        ...result,
      });
    } catch (error: any) {
      logger.error(`[GapRemediation] Error: ${error.message}`);
      return sendError(res, error.message || "Failed to trigger remediation");
    }
  }),
);

function getOrgProfileId(req: Request): string | null {
  return (
    (req as any).user?.claims?.metadata?.orgProfileId || (req as any).user?.orgProfileId || null
  );
}

router.get(
  "/",
  isAuthenticated,
  asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = getOrgProfileId(req);
      if (!orgProfileId) return sendError(res, "Organization context required", 403);

      const framework = req.query.framework as string | undefined;

      // Fetch controls (optionally scoped to one framework)
      const controls = await db
        .select()
        .from(complianceControls)
        .where(framework ? eq(complianceControls.framework, framework) : (undefined as any));

      if (!controls.length) {
        return sendSuccess(res, {
          gaps: [],
          summary: { total: 0, gapsCount: 0, coveredCount: 0, coveragePercent: 100 },
          byFramework: [],
          bySeverity: {},
        });
      }

      // Fetch all org evidence with control links in one query
      const linkedControls = await db
        .select({
          controlId: evidenceControlLinks.controlId,
          evidenceId: evidenceControlLinks.evidenceId,
        })
        .from(evidenceControlLinks)
        .innerJoin(evidenceItems, eq(evidenceControlLinks.evidenceId, evidenceItems.id))
        .where(eq(evidenceItems.orgProfileId, orgProfileId));

      // Build a set of controlIds that have at least one active evidence link
      const coveredControlIds = new Set(
        linkedControls.filter((l) => l.controlId).map((l) => l.controlId as string),
      );

      // Identify gaps: controls with no org evidence linked
      const gaps = controls
        .filter((c) => !coveredControlIds.has(c.id))
        .map((c) => ({
          controlId: c.controlId || c.id,
          dbId: c.id,
          name: c.name,
          framework: c.framework || "Unknown",
          category: c.category || "General",
          domain: c.domain || null,
          implementationStatus: c.implementationStatus || "not_started",
          severity: deriveSeverity(c),
          description: c.description || null,
          guidance: c.implementationGuidance || null,
          remediationLink: "/evidence-library",
        }));

      // Summary
      const total = controls.length;
      const gapsCount = gaps.length;
      const coveredCount = total - gapsCount;
      const coveragePercent = total > 0 ? Math.round((coveredCount / total) * 100) : 100;

      // Group by framework
      const frameworkMap = new Map<
        string,
        { framework: string; total: number; gaps: number; coverage: number }
      >();
      for (const c of controls) {
        const fw = c.framework || "Unknown";
        if (!frameworkMap.has(fw))
          frameworkMap.set(fw, { framework: fw, total: 0, gaps: 0, coverage: 0 });
        frameworkMap.get(fw)!.total++;
      }
      for (const g of gaps) {
        const fw = g.framework;
        if (frameworkMap.has(fw)) frameworkMap.get(fw)!.gaps++;
      }
      const byFramework = Array.from(frameworkMap.values())
        .map((f) => ({
          ...f,
          coverage: f.total > 0 ? Math.round(((f.total - f.gaps) / f.total) * 100) : 100,
        }))
        .sort((a, b) => a.coverage - b.coverage); // worst first

      // Group by severity
      const bySeverity: Record<string, number> = { critical: 0, high: 0, medium: 0, low: 0 };
      for (const g of gaps) {
        bySeverity[g.severity] = (bySeverity[g.severity] ?? 0) + 1;
      }

      return sendSuccess(res, {
        gaps: gaps.sort((a, b) => {
          const order = { critical: 0, high: 1, medium: 2, low: 3 };
          return (
            (order[a.severity as keyof typeof order] ?? 3) -
            (order[b.severity as keyof typeof order] ?? 3)
          );
        }),
        summary: { total, gapsCount, coveredCount, coveragePercent },
        byFramework,
        bySeverity,
      });
    } catch (error) {
      logger.error("[GapAnalysis] Error:", error);
      return sendError(res, "Failed to compute gap analysis");
    }
  }),
);

function deriveSeverity(control: any): "critical" | "high" | "medium" | "low" {
  const status = control.implementationStatus || "";
  if (status === "not_started") return "high";
  if (status === "partially_implemented") return "medium";
  // Check framework keywords for criticality
  const name = (control.name || "").toLowerCase();
  if (name.includes("access control") || name.includes("encryption") || name.includes("incident"))
    return "critical";
  if (name.includes("audit") || name.includes("logging") || name.includes("vulnerability"))
    return "high";
  return "medium";
}

export default router;
