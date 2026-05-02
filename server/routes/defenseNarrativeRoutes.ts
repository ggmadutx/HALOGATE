/**
 * Defense Narrative Routes
 *
 * POST /api/defense-narrative/generate
 *   Generates a legal-brief-format narrative for a regulatory inquiry.
 *   Chains statute text + Bitcoin blockchain proof + LLM into one document.
 *
 * GET  /api/defense-narrative/statutes
 *   List all statutes in the registry (optionally filtered by framework/jurisdiction).
 *
 * GET  /api/defense-narrative/statutes/search?q=&jurisdiction=
 *   Full-text search across statute text and section numbers.
 */

import type { Express, Request, Response } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { asyncHandler } from "../asyncHandler";
import { getSecureOrgProfileId } from "../lib/secureOrgProfile";
import { logger } from "../logger";
import { AuditLogService } from "../services/auditLogService";
import { defenseNarrativeService } from "../services/defenseNarrativeService";
import {
  getStatutesByFramework,
  searchStatutes,
  getCrossBorderStatutes,
  ensureStatutesSeed,
} from "../services/statuteRegistryService";

export function registerDefenseNarrativeRoutes(app: Express): void {
  /**
   * POST /api/defense-narrative/generate
   * Body: { regulatoryRef, frameworkId?, controlDescription, evidenceSummary? }
   */
  app.post(
    "/api/defense-narrative/generate",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileId(req);
      if (!orgProfileId) {
        return res.status(403).json({ error: "no_tenant_context" });
      }

      const { regulatoryRef, frameworkId, controlDescription, evidenceSummary } = req.body ?? {};
      if (!regulatoryRef || !controlDescription) {
        return res.status(400).json({
          error: "regulatoryRef and controlDescription are required",
        });
      }

      const reqUser = req.user as { claims?: { sub?: string }; id?: string } | undefined;
      const userId = reqUser?.claims?.sub ?? reqUser?.id ?? "unknown";
      const orgIdStr = String(orgProfileId);

      let brief;
      try {
        brief = await defenseNarrativeService.generateDefenseBrief({
          orgProfileId: orgIdStr,
          regulatoryRef,
          frameworkId,
          controlDescription,
          evidenceSummary,
        });
      } catch (err: any) {
        logger.error("[DefenseNarrative] Brief generation failed:", err?.message);
        await AuditLogService.log({
          orgProfileId: orgIdStr,
          userId,
          action: "defense_narrative.failed",
          resourceType: "defense_narrative",
          resourceId: regulatoryRef,
          severity: "warning",
          details: { regulatoryRef, frameworkId, error: err?.message },
        }).catch((err) => logger.warn("[DefenseNarrative] Audit log failed:", err));
        return res.status(500).json({ error: "brief_generation_failed", message: err?.message });
      }

      await AuditLogService.log({
        orgProfileId: orgIdStr,
        userId,
        action: "defense_narrative.generated",
        resourceType: "defense_narrative",
        resourceId: regulatoryRef,
        severity: "info",
        details: {
          regulatoryRef,
          frameworkId,
          hasBlockchainProof: !!brief.blockchainProof,
          synthetic: brief.synthetic,
        },
      }).catch((err) => logger.warn("[DefenseNarrative] Audit log failed:", err));

      return res.json({ success: true, brief });
    }),
  );

  /**
   * GET /api/defense-narrative/statutes?frameworkId=GDPR&crossBorderOnly=true
   */
  app.get(
    "/api/defense-narrative/statutes",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      await ensureStatutesSeed();
      const { frameworkId, crossBorderOnly } = req.query as Record<string, string>;

      if (crossBorderOnly === "true") {
        const rows = await getCrossBorderStatutes(frameworkId);
        return res.json({ statutes: rows });
      }

      if (frameworkId) {
        const rows = await getStatutesByFramework(frameworkId);
        return res.json({ statutes: rows });
      }

      return res.status(400).json({ error: "Provide frameworkId or crossBorderOnly=true" });
    }),
  );

  /**
   * GET /api/defense-narrative/statutes/search?q=consent&jurisdiction=NG
   */
  app.get(
    "/api/defense-narrative/statutes/search",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      await ensureStatutesSeed();
      const { q, jurisdiction } = req.query as Record<string, string>;
      if (!q || q.trim().length < 2) {
        return res.status(400).json({ error: "q must be at least 2 characters" });
      }
      const rows = await searchStatutes(q.trim(), jurisdiction);
      return res.json({ statutes: rows });
    }),
  );
}
