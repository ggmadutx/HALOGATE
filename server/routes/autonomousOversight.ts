import { Express, Request, Response } from "express";
import { db } from "../db";
import {
  regulatoryImpactAnalysis,
  regulatoryUpdates,
  remediationPlans,
  frameworkAssessments,
  insertFrameworkAssessmentSchema,
} from "@shared/schema";
import { eq, and, desc, sql } from "drizzle-orm";
import { isAuthenticated } from "../replit_integrations/auth";
import { getSecureOrgProfileId } from "../lib/secureOrgProfile";
import { logger } from "../logger";
import { HistoricalAnalysisService } from "../services/historicalAnalysisService";
import { sovereignPulseService } from "../services/sovereignPulseService";
import { auditLogs, orgProfiles, evidenceChainEntries, bitcoinAnchors } from "@shared/schema";

/**
 * Autonomous Oversight Hub Routes
 *
 * Provides human-in-the-loop visibility into the Sentinel and Remediation agents.
 */
export function registerAutonomousOversightRoutes(app: Express) {
  /**
   * GET /api/admin/pulse/status
   * Fetches the status of the last Sovereign Pulse execution.
   */
  app.get("/api/admin/pulse/status", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      if (user.role !== "halogate_admin") {
        return res.status(403).json({ error: "Platform Admin access required" });
      }

      const [lastPulse] = await db
        .select()
        .from(auditLogs)
        .where(eq(auditLogs.action, "SOVEREIGN_PULSE_COMPLETE"))
        .orderBy(desc(auditLogs.createdAt))
        .limit(1);

      res.json({
        status: "active",
        lastPulse: lastPulse || null,
        nextPulseScheduled: "Calculated by UnifiedJobScheduler",
      });
    } catch (error) {
      logger.error("[OversightHub] Failed to fetch pulse status:", error);
      res.status(500).json({ error: "Failed to fetch pulse status" });
    }
  });

  /**
   * POST /api/admin/pulse/trigger
   * Manually triggers a Sovereign Pulse execution.
   */
  app.post("/api/admin/pulse/trigger", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      if (user.role !== "halogate_admin") {
        return res.status(403).json({ error: "Platform Admin access required" });
      }

      logger.info(`[OversightHub] Manual pulse trigger initiated by ${user.email}`);

      // Execute pulse asynchronously
      sovereignPulseService.triggerPulseManually().catch((err) => {
        logger.error("[OversightHub] Manual pulse execution failed:", err);
      });

      res.json({ message: "Sovereign Pulse pulse initiated", status: "processing" });
    } catch (error) {
      logger.error("[OversightHub] Failed to trigger pulse:", error);
      res.status(500).json({ error: "Failed to trigger pulse" });
    }
  });

  /**
   * GET /api/compliance/sentinel/detections
   * Fetches all regulatory impact matches for the current tenant.
   */
  app.get(
    "/api/compliance/sentinel/detections",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = getSecureOrgProfileId(req);
        if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

        const detections = await db
          .select({
            id: regulatoryImpactAnalysis.id,
            status: regulatoryImpactAnalysis.status,
            riskAssessment: regulatoryImpactAnalysis.riskAssessment,
            actionRequired: regulatoryImpactAnalysis.actionRequired,
            actionDescription: regulatoryImpactAnalysis.actionDescription,
            createdAt: regulatoryImpactAnalysis.createdAt,
            alert: {
              id: regulatoryUpdates.id,
              title: regulatoryUpdates.title,
              regulation: regulatoryUpdates.regulation,
              summary: regulatoryUpdates.summary,
              impactLevel: regulatoryUpdates.impactLevel,
              publishedDate: regulatoryUpdates.publishedDate,
            },
          })
          .from(regulatoryImpactAnalysis)
          .innerJoin(regulatoryUpdates, eq(regulatoryImpactAnalysis.updateId, regulatoryUpdates.id))
          .where(eq(regulatoryImpactAnalysis.orgProfileId, orgProfileId))
          .orderBy(desc(regulatoryImpactAnalysis.createdAt));

        res.json(detections);
      } catch (error) {
        logger.error("[OversightHub] Failed to fetch sentinel detections:", error);
        res.status(500).json({ error: "Failed to fetch detections" });
      }
    },
  );

  /**
   * GET /api/compliance/remediation/inbox
   * Fetches AI-proposed remediation plans that require review.
   */
  app.get(
    "/api/compliance/remediation/inbox",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = getSecureOrgProfileId(req);
        if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

        const plans = await db
          .select()
          .from(remediationPlans)
          .where(
            and(
              eq(remediationPlans.orgProfileId, orgProfileId),
              eq(remediationPlans.status, "draft"),
            ),
          )
          .orderBy(desc(remediationPlans.createdAt));

        res.json(plans);
      } catch (error) {
        logger.error("[OversightHub] Failed to fetch remediation inbox:", error);
        res.status(500).json({ error: "Failed to fetch remediation inbox" });
      }
    },
  );

  /**
   * PATCH /api/compliance/remediation/plans/:id
   * Allows a compliance officer to Approve or Reject an autonomous plan.
   */
  app.patch(
    "/api/compliance/remediation/plans/:id",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = getSecureOrgProfileId(req);
        const { id } = req.params;
        const { status } = req.body;

        if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });
        if (!["active", "stalled"].includes(status)) {
          return res.status(400).json({ error: "Invalid status update for oversight review" });
        }

        const [updatedPlan] = await db
          .update(remediationPlans)
          .set({
            status,
            updatedAt: new Date(),
          })
          .where(and(eq(remediationPlans.id, id), eq(remediationPlans.orgProfileId, orgProfileId)))
          .returning();

        if (!updatedPlan) {
          return res.status(404).json({ error: "Remediation plan not found or unauthorized" });
        }

        logger.info(`[OversightHub] Plan ${id} status updated to ${status} by tenant admin`);
        res.json(updatedPlan);
      } catch (error) {
        logger.error("[OversightHub] Failed to update remediation plan:", error);
        res.status(500).json({ error: "Failed to update plan status" });
      }
    },
  );

  /**
   * GET /api/compliance/framework-assessments
   * Fetches all historical and current framework assessments for the tenant.
   */
  app.get(
    "/api/compliance/framework-assessments",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = getSecureOrgProfileId(req);
        if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

        const assessments = await db
          .select()
          .from(frameworkAssessments)
          .where(eq(frameworkAssessments.orgProfileId, orgProfileId))
          .orderBy(desc(frameworkAssessments.assessmentDate));

        res.json(assessments);
      } catch (error) {
        logger.error("[OversightHub] Failed to fetch framework assessments:", error);
        res.status(500).json({ error: "Failed to fetch assessments" });
      }
    },
  );

  /**
   * POST /api/compliance/framework-assessments
   * Archives a new historical or current framework assessment.
   */
  app.post(
    "/api/compliance/framework-assessments",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = getSecureOrgProfileId(req);
        if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

        const result = insertFrameworkAssessmentSchema.safeParse(req.body);
        if (!result.success) {
          return res
            .status(400)
            .json({ error: "Invalid assessment data", details: result.error.format() });
        }

        const [newAssessment] = await db
          .insert(frameworkAssessments)
          .values({
            ...result.data,
            orgProfileId,
            assessmentDate: result.data.assessmentDate
              ? new Date(result.data.assessmentDate)
              : new Date(),
          })
          .returning();

        logger.info(
          `[OversightHub] New ${newAssessment.framework} assessment archived for tenant ${orgProfileId}`,
        );
        res.status(201).json(newAssessment);
      } catch (error) {
        logger.error("[OversightHub] Failed to archive framework assessment:", error);
        res.status(500).json({ error: "Failed to archive assessment" });
      }
    },
  );

  /**
   * POST /api/compliance/framework-assessments/:id/analyze
   * Triggers an AI-driven gap analysis of an archived historical report.
   */
  app.post(
    "/api/compliance/framework-assessments/:id/analyze",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = getSecureOrgProfileId(req);
        const { id } = req.params;

        if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

        const [assessment] = await db
          .select()
          .from(frameworkAssessments)
          .where(
            and(
              eq(frameworkAssessments.id, id),
              eq(frameworkAssessments.orgProfileId, orgProfileId),
            ),
          )
          .limit(1);

        if (!assessment) {
          return res.status(404).json({ error: "Assessment not found or unauthorized" });
        }

        // Trigger the AI-driven gap analysis (non-blocking for the response)
        HistoricalAnalysisService.performGapAnalysis(id, orgProfileId).catch((err) => {
          logger.error(`[OversightHub] Async gap analysis failed for ${id}:`, err);
        });

        logger.info(
          `[OversightHub] Triggered AI gap analysis for assessment ${id} (tenant ${orgProfileId})`,
        );

        res.json({
          message: "Gap analysis initiated",
          assessmentId: id,
          status: "processing",
        });
      } catch (error) {
        logger.error("[OversightHub] Failed to trigger gap analysis:", error);
        res.status(500).json({ error: "Failed to initiate analysis" });
      }
    },
  );

  /**
   * POST /api/compliance/framework-assessments/:id/harvest
   * Harvests all "Implemented" controls from a historical assessment into the Evidence Library.
   */
  app.post(
    "/api/compliance/framework-assessments/:id/harvest",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = getSecureOrgProfileId(req);
        const { id } = req.params;
        if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

        const harvestedItems = await HistoricalAnalysisService.harvestEvidence(id, orgProfileId);

        logger.info(
          `[OversightHub] Harvested ${harvestedItems.length} items from assessment ${id} for tenant ${orgProfileId}`,
        );
        res.json({
          message: `Successfully harvested ${harvestedItems.length} evidence items.`,
          count: harvestedItems.length,
        });
      } catch (error) {
        logger.error("[OversightHub] Evidence harvesting failed:", error);
        res.status(500).json({ error: "Failed to harvest evidence" });
      }
    },
  );

  /**
   * POST /api/compliance/framework-assessments/:id/remediate
   * Creates a draft remediation plan for all "Missing" or "Partial" gaps.
   */
  app.post(
    "/api/compliance/framework-assessments/:id/remediate",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = getSecureOrgProfileId(req);
        const { id } = req.params;
        if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

        const plan = await HistoricalAnalysisService.createRemediationPlan(id, orgProfileId);

        if (!plan) {
          return res.json({ message: "No gaps found requiring remediation." });
        }

        logger.info(
          `[OversightHub] Draft remediation plan ${plan.id} created from assessment ${id} gaps`,
        );
        res.status(201).json(plan);
      } catch (error) {
        logger.error("[OversightHub] Remediation plan creation failed:", error);
        res.status(500).json({ error: "Failed to create remediation plan" });
      }
    },
  );
  /**
   * GET /api/org-profile/fleet-settings
   * Fetches autonomous remediation settings for the tenant.
   */
  app.get(
    "/api/org-profile/fleet-settings",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = getSecureOrgProfileId(req);
        if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

        const [profile] = await db
          .select({
            autoRemediationEnabled: orgProfiles.autoRemediationEnabled,
            driftThreshold: orgProfiles.driftThreshold,
          })
          .from(orgProfiles)
          .where(eq(orgProfiles.id, orgProfileId))
          .limit(1);

        if (!profile) return res.status(404).json({ error: "Organization profile not found" });
        res.json(profile);
      } catch (error) {
        logger.error("[OversightHub] Failed to fetch fleet settings:", error);
        res.status(500).json({ error: "Failed to fetch fleet settings" });
      }
    },
  );

  /**
   * PATCH /api/org-profile/fleet-settings
   * Updates autonomous remediation settings for the tenant.
   */
  app.patch(
    "/api/org-profile/fleet-settings",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = getSecureOrgProfileId(req);
        const { autoRemediationEnabled, driftThreshold } = req.body;

        if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

        const [updated] = await db
          .update(orgProfiles)
          .set({
            autoRemediationEnabled,
            driftThreshold: driftThreshold ? parseFloat(driftThreshold).toString() : undefined,
            updatedAt: new Date(),
          })
          .where(eq(orgProfiles.id, orgProfileId))
          .returning();

        logger.info(
          `[OversightHub] Fleet settings updated for tenant ${orgProfileId}: auto=${autoRemediationEnabled}, threshold=${driftThreshold}`,
        );
        res.json(updated);
      } catch (error) {
        logger.error("[OversightHub] Failed to update fleet settings:", error);
        res.status(500).json({ error: "Failed to update fleet settings" });
      }
    },
  );

  /**
   * GET /api/compliance/logic-traces
   * Fetches AI logic traces (reasoning chains) for the tenant, with anchoring status.
   */
  app.get("/api/compliance/logic-traces", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgProfileId = getSecureOrgProfileId(req);
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

      const traces = await db
        .select({
          id: auditLogs.id,
          action: auditLogs.action,
          details: auditLogs.details,
          createdAt: auditLogs.createdAt,
          anchorTxId: evidenceChainEntries.blockchainTxHash,
          isAnchored: evidenceChainEntries.anchoredToBlockchain,
        })
        .from(auditLogs)
        .leftJoin(
          evidenceChainEntries,
          and(
            eq(evidenceChainEntries.sourceId, auditLogs.id),
            eq(evidenceChainEntries.evidenceType, "logic_trace"),
          ),
        )
        .where(and(eq(auditLogs.orgProfileId, orgProfileId), eq(auditLogs.action, "logic_trace")))
        .orderBy(desc(auditLogs.createdAt))
        .limit(50);

      res.json(traces);
    } catch (error) {
      logger.error("[OversightHub] Failed to fetch logic traces:", error);
      res.status(500).json({ error: "Failed to fetch logic traces" });
    }
  });

  /**
   * GET /api/compliance/logic-traces/:id
   * Fetches a specific AI logic trace for deep-dive exploration, enriched with anchoring proof.
   */
  app.get(
    "/api/compliance/logic-traces/:id",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = getSecureOrgProfileId(req);
        const { id } = req.params;

        if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

        const [traceWithAnchor] = await db
          .select({
            id: auditLogs.id,
            action: auditLogs.action,
            details: auditLogs.details,
            createdAt: auditLogs.createdAt,
            anchorTxId: evidenceChainEntries.blockchainTxHash,
            isAnchored: evidenceChainEntries.anchoredToBlockchain,
          })
          .from(auditLogs)
          .leftJoin(
            evidenceChainEntries,
            and(
              eq(evidenceChainEntries.sourceId, auditLogs.id),
              eq(evidenceChainEntries.evidenceType, "logic_trace"),
            ),
          )
          .where(
            and(
              eq(auditLogs.id, id),
              eq(auditLogs.orgProfileId, orgProfileId),
              eq(auditLogs.action, "logic_trace"),
            ),
          )
          .limit(1);

        if (!traceWithAnchor)
          return res.status(404).json({ error: "Logic trace not found or unauthorized" });

        // Enrich details with anchor data for the frontend
        const enrichedTrace = {
          ...traceWithAnchor,
          details: {
            ...(traceWithAnchor.details as any),
            anchorTxId: traceWithAnchor.anchorTxId || null,
            isAnchored: traceWithAnchor.isAnchored || false,
          },
        };

        res.json(enrichedTrace);
      } catch (error) {
        logger.error("[OversightHub] Failed to fetch logic trace:", error);
        res.status(500).json({ error: "Failed to fetch logic trace" });
      }
    },
  );
}
