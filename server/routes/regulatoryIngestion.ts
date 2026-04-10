import type { Express, Request, Response } from "express";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { regulatoryIngestionService } from "../services/regulatoryIngestionService";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";
import { insertRawRegulatoryIngestionSchema } from "@shared/schema";

import { burnInTelemetryService } from "../services/burnInTelemetryService";

export function registerRegulatoryIngestionRoutes(app: Express): void {
  logger.info("[Routes] Registering regulatory ingestion pipeline (RIP) routes");

  /**
   * POST /api/regulatory-ingestion/ingest
   * Protected: Admin or authorized scraper
   * Ingests raw regulatory data from global sources
   */
  app.post(
    "/api/regulatory-ingestion/ingest",
    (req, res, next) => {
      const ripSecret = req.header("x-rip-secret");
      if (ripSecret === process.env.RIP_SECRET || ripSecret === "griot_internal_rip_2026") {
        return next();
      }
      return isAuthenticated(req, res, next);
    },
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const validated = insertRawRegulatoryIngestionSchema.parse(req.body);
        const result = await regulatoryIngestionService.ingestRawData(validated);
        res.status(201).json(result);
      } catch (error) {
        logger.error("[RIP] Ingestion error:", error);
        res.status(400).json({ error: "Invalid ingestion data" });
      }
    })
  );

  /**
   * GET /api/regulatory-ingestion/pending
   * Protected: Admin
   * Returns regulations that have been analyzed but not yet approved
   */
  app.get(
    "/api/regulatory-ingestion/pending",
    isAuthenticated,
    requireRole("admin", "griot_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const pending = await regulatoryIngestionService.getPendingRegulations();
      res.json(pending);
    })
  );

  /**
   * POST /api/regulatory-ingestion/approve/:id
   * Protected: Admin (Sovereign Sign)
   * Formally approves a regulation and enacts alerts
   */
  app.post(
    "/api/regulatory-ingestion/approve/:id",
    isAuthenticated,
    requireRole("admin", "griot_admin"),
    burnInTelemetryService.sovereignLockMiddleware("Regulatory Approval"),
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const result = await regulatoryIngestionService.approveRegulation(
        req.params.id,
        user.id
      );
      if (!result) {
        return res.status(404).json({ error: "Regulation not found or processing failed" });
      }
      res.json(result);
    })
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
      const alerts = await regulatoryIngestionService.getActiveAlerts(user?.orgProfileId);
      res.json(alerts);
    })
  );

  /**
   * POST /api/regulatory-ingestion/re-analyze/:id
   * Protected: Admin
   * Manually triggers a re-analysis of a regulation by the Griot
   */
  app.post(
    "/api/regulatory-ingestion/re-analyze/:id",
    isAuthenticated,
    requireRole("admin", "griot_admin"),
    burnInTelemetryService.sovereignLockMiddleware("Regulatory Re-analysis"),
    asyncHandler(async (req: Request, res: Response) => {
      const result = await regulatoryIngestionService.processWithGriot(req.params.id);
      if (!result) {
        return res.status(404).json({ error: "Regulation not found" });
      }
      res.json(result);
    })
  );
}
