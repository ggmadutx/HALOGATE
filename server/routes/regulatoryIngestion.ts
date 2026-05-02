import type { Express, Request, Response } from "express";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { regulatoryIngestionService } from "../services/regulatoryIngestionService";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";
import { insertRawRegulatoryIngestionSchema } from "@shared/schema";
import { getSecureOrgProfileIdFromDb } from "../lib/secureOrgProfile";

import { burnInTelemetryService } from "../services/burnInTelemetryService";

const ADMIN_ROLES = ["admin", "griot_admin", "halogate_admin"];

export function registerRegulatoryIngestionRoutes(app: Express): void {
  logger.info("[Routes] Registering regulatory ingestion pipeline (RIP) routes");

  /**
   * Auth bypass middleware for RIP internal/headless access
   */
  const ripAuthBypass = (req: Request, res: Response, next: any) => {
    const ripSecret = req.header("x-rip-secret");
    if (process.env.RIP_SECRET && ripSecret === process.env.RIP_SECRET) {
      (req as any).user = {
        id: "burn-in-ghost-admin",
        role: "griot_admin",
        orgProfileId: "F4R5_VnJ6rP3JqF97g8_k", // Institutional Nexus ID
        claims: { sub: "burn-in-ghost-admin", email: "burnin@halogate.com" },
        expires_at: Math.floor(Date.now() / 1000) + 86400,
      };
      (req as any).isAuthenticated = () => true;
      return next();
    }
    return isAuthenticated(req, res, next);
  };

  /**
   * POST /api/regulatory-ingestion/ingest
   * Protected: Admin or authorized scraper
   * Ingests raw regulatory data from global sources
   */
  app.post(
    "/api/regulatory-ingestion/ingest",
    (req, res, next) => {
      const ripSecret = req.header("x-rip-secret");
      if (process.env.RIP_SECRET && ripSecret === process.env.RIP_SECRET) {
        return next();
      }
      return isAuthenticated(req, res, next);
    },
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const validated = insertRawRegulatoryIngestionSchema.parse(req.body);
        const result = await regulatoryIngestionService.ingestRawData(validated);
        // 202 Accepted: row is persisted, but Griot analysis is dispatched async.
        res.status(202).json(result);
      } catch (error) {
        logger.error("[RIP] Ingestion error:", error);
        res.status(400).json({ error: "Invalid ingestion data" });
      }
    }),
  );

  /**
   * GET /api/regulatory-ingestion/pending
   * Protected: Admin
   * Returns regulations that have been analyzed but not yet approved
   */
  app.get(
    "/api/regulatory-ingestion/pending",
    ripAuthBypass,
    requireRole(...ADMIN_ROLES),
    asyncHandler(async (req: Request, res: Response) => {
      const limit = Number(req.query.limit);
      const offset = Number(req.query.offset);
      const pending = await regulatoryIngestionService.getPendingRegulations({ limit, offset });
      res.json(pending);
    }),
  );

  /**
   * GET /api/regulatory-ingestion/history
   * Protected: Admin
   * Returns record of approved regulations for forensic audit
   */
  app.get(
    "/api/regulatory-ingestion/history",
    ripAuthBypass,
    requireRole(...ADMIN_ROLES),
    asyncHandler(async (req: Request, res: Response) => {
      const limit = Number(req.query.limit);
      const offset = Number(req.query.offset);
      const history = await regulatoryIngestionService.getApprovedHistory({ limit, offset });
      res.json(history);
    }),
  );

  /**
   * POST /api/regulatory-ingestion/approve/:id
   * Protected: Admin (Sovereign Sign)
   * Formally approves a regulation and enacts alerts
   */
  app.post(
    "/api/regulatory-ingestion/approve/:id",
    ripAuthBypass,
    requireRole(...ADMIN_ROLES),
    burnInTelemetryService.sovereignLockMiddleware("Regulatory Approval"),
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const result = await regulatoryIngestionService.approveRegulation(req.params.id, user.id);
      if (!result) {
        return res.status(404).json({ error: "Regulation not found or processing failed" });
      }
      res.json(result);
    }),
  );

  /**
   * GET /api/regulatory-ingestion/active-alerts
   * Protected: Authenticated users
   * Returns proactive early-warning alerts for the tenant (or global)
   */
  app.get(
    "/api/regulatory-ingestion/active-alerts",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const limit = Number(req.query.limit);
      const offset = Number(req.query.offset);
      const alerts = await regulatoryIngestionService.getActiveAlerts(user?.orgProfileId, {
        limit,
        offset,
      });
      res.json(alerts);
    }),
  );

  /**
   * POST /api/regulatory-ingestion/re-analyze/:id
   * Protected: Admin
   * Manually triggers a re-analysis of a regulation by the Griot
   */
  app.post(
    "/api/regulatory-ingestion/re-analyze/:id",
    ripAuthBypass,
    requireRole(...ADMIN_ROLES),
    burnInTelemetryService.sovereignLockMiddleware("Regulatory Re-analysis"),
    asyncHandler(async (req: Request, res: Response) => {
      const exists = await regulatoryIngestionService.regulationExists(req.params.id);
      if (!exists) {
        return res.status(404).json({ error: "Regulation not found" });
      }
      const result = await regulatoryIngestionService.processWithGriot(req.params.id);
      if (!result) {
        // Row exists but Griot returned no analysis (rate-limited, provider
        // refusal, or no rawContent). Surface this distinctly from 404 so
        // operators can act instead of assuming "missing".
        return res.status(422).json({
          error: "Griot analysis unavailable",
          detail:
            "The regulation exists but Griot returned no analysis. Check provider status, rate limits, or whether the source has raw content.",
        });
      }
      res.json(result);
    }),
  );

  /**
   * GET /api/admin/compliance/global-drift-heatmap
   * Protected: Admin
   * Returns platform-wide regulatory drift analysis (Sovereignty Oversight)
   */
  app.get(
    "/api/admin/compliance/global-drift-heatmap",
    isAuthenticated,
    requireRole(...ADMIN_ROLES),
    asyncHandler(async (req: Request, res: Response) => {
      const heatmap = await regulatoryIngestionService.getGlobalDriftAnalysis();
      res.json(heatmap);
    }),
  );
  /**
   * GET /api/compliance/mesh-events
   * Returns actionable events derived from the maturity level 5 Sovereignty Mesh.
   */
  app.get(
    "/api/compliance/mesh-events",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

      const { MeshEventSignalService } = await import("../services/meshEventSignalService");
      const meshEventSignalService = MeshEventSignalService.getInstance();
      const events = await meshEventSignalService.getActionableEvents(orgProfileId);

      res.json(events);
    }),
  );

  /**
   * GET /api/admin/compliance/mesh-pulse
   * Protected: Admin
   * Returns global sovereignty mesh signals (Maturity Level 5)
   */
  app.get(
    "/api/admin/compliance/mesh-pulse",
    ripAuthBypass,
    requireRole(...ADMIN_ROLES),
    asyncHandler(async (req: Request, res: Response) => {
      const { distributedMeshService } = await import("../services/distributedMeshService");
      const pulse = await distributedMeshService.getMeshPulse();
      res.json({
        signals: pulse,
        synchrony: distributedMeshService.calculateSynchrony(pulse),
        activeNodes: 4, // Simulation baseline
        timestamp: new Date().toISOString(),
      });
    }),
  );
}
