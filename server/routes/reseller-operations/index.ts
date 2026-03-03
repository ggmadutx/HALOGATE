/**
 * Reseller Partner Operations API Routes
 *
 * Protected endpoints for reseller/partner accounts.
 * Requires partner authentication with active partner status.
 */

import type { Express } from "express";
import { resellerOperationsService } from "../../services/resellerOperationsService";
import { logger } from "../../logger";

function isPartner(req: any): boolean {
  const user = req.user;
  // Check if user has partner role or is associated with a partner account
  return user?.role === "partner" || user?.resellerPartnerId;
}

export function registerResellerOperationsRoutes(app: Express) {
  // Middleware to check partner access
  const requirePartner = (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Authentication required" });
    }

    if (!isPartner(req)) {
      return res.status(403).json({ error: "Partner access required" });
    }

    next();
  };

  /**
   * GET /api/reseller/operations/pipeline
   * Get client pipeline metrics
   */
  app.get("/api/reseller/operations/pipeline", requirePartner, async (req, res) => {
    try {
      const partnerId = req.user.resellerPartnerId || req.user.id;
      const pipeline = await resellerOperationsService.getClientPipelineMetrics(partnerId);
      res.json(pipeline);
    } catch (error) {
      logger.error("Error fetching pipeline metrics:", error);
      res.status(500).json({ error: "Failed to fetch pipeline metrics" });
    }
  });

  /**
   * GET /api/reseller/operations/commissions
   * Get commission tracking metrics
   */
  app.get("/api/reseller/operations/commissions", requirePartner, async (req, res) => {
    try {
      const partnerId = req.user.resellerPartnerId || req.user.id;
      const commissions = await resellerOperationsService.getCommissionMetrics(partnerId);
      res.json(commissions);
    } catch (error) {
      logger.error("Error fetching commission metrics:", error);
      res.status(500).json({ error: "Failed to fetch commission metrics" });
    }
  });

  /**
   * GET /api/reseller/operations/performance
   * Get performance metrics
   */
  app.get("/api/reseller/operations/performance", requirePartner, async (req, res) => {
    try {
      const partnerId = req.user.resellerPartnerId || req.user.id;
      const performance = await resellerOperationsService.getPerformanceMetrics(partnerId);
      res.json(performance);
    } catch (error) {
      logger.error("Error fetching performance metrics:", error);
      res.status(500).json({ error: "Failed to fetch performance metrics" });
    }
  });

  /**
   * GET /api/reseller/operations/training
   * Get training and certification status
   */
  app.get("/api/reseller/operations/training", requirePartner, async (req, res) => {
    try {
      const partnerId = req.user.resellerPartnerId || req.user.id;
      const training = await resellerOperationsService.getTrainingStatus(partnerId);
      res.json(training);
    } catch (error) {
      logger.error("Error fetching training status:", error);
      res.status(500).json({ error: "Failed to fetch training status" });
    }
  });

  /**
   * GET /api/reseller/operations/mdf
   * Get MDF (Marketing Development Funds) metrics
   */
  app.get("/api/reseller/operations/mdf", requirePartner, async (req, res) => {
    try {
      const partnerId = req.user.resellerPartnerId || req.user.id;
      const mdf = await resellerOperationsService.getMDFMetrics(partnerId);
      res.json(mdf);
    } catch (error) {
      logger.error("Error fetching MDF metrics:", error);
      res.status(500).json({ error: "Failed to fetch MDF metrics" });
    }
  });

  /**
   * GET /api/reseller/operations/deals
   * Get recent deal registrations
   */
  app.get("/api/reseller/operations/deals", requirePartner, async (req, res) => {
    try {
      const partnerId = req.user.resellerPartnerId || req.user.id;
      const limit = parseInt(req.query.limit as string) || 10;
      const deals = await resellerOperationsService.getDealRegistrations(partnerId, limit);
      res.json({ deals });
    } catch (error) {
      logger.error("Error fetching deal registrations:", error);
      res.status(500).json({ error: "Failed to fetch deal registrations" });
    }
  });

  /**
   * GET /api/reseller/operations/alerts
   * Get partner alerts requiring attention
   */
  app.get("/api/reseller/operations/alerts", requirePartner, async (req, res) => {
    try {
      const partnerId = req.user.resellerPartnerId || req.user.id;
      const alerts = await resellerOperationsService.getPartnerAlerts(partnerId);
      res.json({ alerts });
    } catch (error) {
      logger.error("Error fetching partner alerts:", error);
      res.status(500).json({ error: "Failed to fetch partner alerts" });
    }
  });

  /**
   * GET /api/reseller/operations/overview
   * Get complete partner dashboard overview
   */
  app.get("/api/reseller/operations/overview", requirePartner, async (req, res) => {
    try {
      const partnerId = req.user.resellerPartnerId || req.user.id;
      const overview = await resellerOperationsService.getPartnerDashboardOverview(partnerId);
      res.json(overview);
    } catch (error) {
      logger.error("Error fetching partner dashboard overview:", error);
      res.status(500).json({ error: "Failed to fetch partner dashboard overview" });
    }
  });
}
