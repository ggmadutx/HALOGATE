/**
 * Market Abuse Surveillance Routes
 * 
 * Handles market abuse detection and monitoring endpoints:
 * - Alerts management
 * - Insider list management
 * - SAR (Suspicious Activity Report) filings
 * - Detection patterns configuration
 * - Investigations management
 * - Surveillance dashboard and scanning
 */

import type { Express, Request, Response } from "express";
import { eq } from "drizzle-orm";
import { db } from "../db";
import { 
  marketAbuseAlerts, 
  insiderLists, 
  sarFilings,
  insertMarketAbuseAlertSchema,
  insertInsiderListSchema,
  insertSarFilingSchema
} from "@shared/schema";
import { isAuthenticated } from "./shared/middleware";
import { marketAbuseService } from "../services/marketAbuseService";
import { logger } from "../logger";

export function registerMarketAbuseRoutes(app: Express): void {
  logger.info("[Routes] Registering market abuse routes");

  // GET /api/market-abuse/alerts - List alerts
  app.get("/api/market-abuse/alerts", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const alerts = await db.select().from(marketAbuseAlerts).where(eq(marketAbuseAlerts.orgProfileId, orgId));
      res.json({ alerts, total: alerts.length });
    } catch (error) {
      logger.error("Error fetching market abuse alerts:", error);
      res.status(500).json({ error: "Failed to fetch alerts" });
    }
  });

  // POST /api/market-abuse/alerts - Create alert
  app.post("/api/market-abuse/alerts", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      const validated = insertMarketAbuseAlertSchema.parse({ ...req.body, orgProfileId: orgId });
      const [alert] = await db.insert(marketAbuseAlerts).values(validated).returning();
      res.status(201).json(alert);
    } catch (error) {
      logger.error("Error creating market abuse alert:", error);
      res.status(500).json({ error: "Failed to create alert" });
    }
  });

  // GET /api/market-abuse/insider-list - List insider list entries
  app.get("/api/market-abuse/insider-list", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const entries = await db.select().from(insiderLists).where(eq(insiderLists.orgProfileId, orgId));
      res.json({ entries, total: entries.length });
    } catch (error) {
      logger.error("Error fetching insider list:", error);
      res.status(500).json({ error: "Failed to fetch insider list" });
    }
  });

  // POST /api/market-abuse/insider-list - Create insider list entry
  app.post("/api/market-abuse/insider-list", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      const validated = insertInsiderListSchema.parse({ ...req.body, orgProfileId: orgId });
      const [entry] = await db.insert(insiderLists).values(validated).returning();
      res.status(201).json(entry);
    } catch (error) {
      logger.error("Error creating insider list entry:", error);
      res.status(500).json({ error: "Failed to create insider list entry" });
    }
  });

  // GET /api/market-abuse/sar - List SAR filings
  app.get("/api/market-abuse/sar", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      if (!orgId) {
        return res.status(403).json({ error: "Organization context required" });
      }
      const filings = await db.select().from(sarFilings).where(eq(sarFilings.orgProfileId, orgId));
      res.json({ filings, total: filings.length });
    } catch (error) {
      logger.error("Error fetching SAR filings:", error);
      res.status(500).json({ error: "Failed to fetch SAR filings" });
    }
  });

  // POST /api/market-abuse/sar - Create SAR filing
  app.post("/api/market-abuse/sar", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      const validated = insertSarFilingSchema.parse({ ...req.body, orgProfileId: orgId });
      const [filing] = await db.insert(sarFilings).values(validated).returning();
      res.status(201).json(filing);
    } catch (error) {
      logger.error("Error creating SAR filing:", error);
      res.status(500).json({ error: "Failed to create SAR filing" });
    }
  });

  // GET /api/market-abuse/patterns - List detection patterns
  app.get("/api/market-abuse/patterns", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      const patterns = await marketAbuseService.getPatterns(orgId);
      res.json(patterns);
    } catch (error) {
      logger.error("Error fetching market abuse patterns:", error);
      res.status(500).json({ error: "Failed to fetch patterns" });
    }
  });

  // POST /api/market-abuse/patterns - Configure detection pattern
  app.post("/api/market-abuse/patterns", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      const pattern = await marketAbuseService.createPattern({ ...req.body, organizationId: orgId });
      res.status(201).json(pattern);
    } catch (error) {
      logger.error("Error creating market abuse pattern:", error);
      res.status(500).json({ error: "Failed to create pattern" });
    }
  });

  // GET /api/market-abuse/investigations - List investigations
  app.get("/api/market-abuse/investigations", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      const investigations = await marketAbuseService.getInvestigations(orgId);
      res.json(investigations);
    } catch (error) {
      logger.error("Error fetching investigations:", error);
      res.status(500).json({ error: "Failed to fetch investigations" });
    }
  });

  // POST /api/market-abuse/investigations - Open investigation
  app.post("/api/market-abuse/investigations", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const investigation = await marketAbuseService.createInvestigation(req.body);
      res.status(201).json(investigation);
    } catch (error) {
      logger.error("Error creating investigation:", error);
      res.status(500).json({ error: "Failed to create investigation" });
    }
  });

  // PATCH /api/market-abuse/investigations/:id - Update investigation
  app.patch("/api/market-abuse/investigations/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid investigation ID" });
      }
      const orgId = (req as any).tenantContext?.orgId;
      const investigation = await marketAbuseService.updateInvestigation(id, req.body, orgId);
      if (!investigation) {
        return res.status(404).json({ error: "Investigation not found" });
      }
      res.json(investigation);
    } catch (error) {
      logger.error("Error updating investigation:", error);
      res.status(500).json({ error: "Failed to update investigation" });
    }
  });

  // GET /api/market-abuse/dashboard - Aggregate surveillance metrics
  app.get("/api/market-abuse/dashboard", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      const metrics = await marketAbuseService.getSurveillanceMetrics(orgId);
      res.json(metrics);
    } catch (error) {
      logger.error("Error fetching surveillance dashboard:", error);
      res.status(500).json({ error: "Failed to fetch dashboard metrics" });
    }
  });

  // POST /api/market-abuse/scan - Run detection scan (simulation)
  app.post("/api/market-abuse/scan", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      const scanResult = await marketAbuseService.runSurveillanceScan(orgId);
      res.json(scanResult);
    } catch (error) {
      logger.error("Error running surveillance scan:", error);
      res.status(500).json({ error: "Failed to run scan" });
    }
  });

  // POST /api/market-abuse/sar-report/:alertId - Generate SAR report
  app.post("/api/market-abuse/sar-report/:alertId", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const alertId = parseInt(req.params.alertId);
      if (isNaN(alertId)) {
        return res.status(400).json({ error: "Invalid alert ID" });
      }
      const orgId = (req as any).tenantContext?.orgId;
      const report = await marketAbuseService.generateSARReport(alertId, orgId);
      res.json(report);
    } catch (error) {
      logger.error("Error generating SAR report:", error);
      res.status(500).json({ error: "Failed to generate SAR report" });
    }
  });

  // POST /api/market-abuse/seed - Seed default patterns and sample data
  app.post("/api/market-abuse/seed", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgId = (req as any).tenantContext?.orgId;
      const patterns = await marketAbuseService.seedDefaultPatterns(orgId);
      const investigations = await marketAbuseService.seedSampleInvestigations();
      res.json({ patterns, investigations, message: "Seed data created successfully" });
    } catch (error) {
      logger.error("Error seeding market abuse data:", error);
      res.status(500).json({ error: "Failed to seed data" });
    }
  });
}
