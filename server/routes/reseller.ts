/**
 * Reseller Routes
 * 
 * Handles reseller domain operations:
 * - Partner code validation (public)
 * - Client submissions
 * - Managed client CRUD operations
 * - Client onboarding progress
 * - Governance configuration
 * - Health snapshots
 * - Auditor access management
 * - Auditor activity logging
 */

import type { Express, Request, Response } from "express";
import { isAuthenticated, requireRole, validateBody } from "./shared/middleware";
import { asyncHandler } from "../asyncHandler";
import { storage } from "../storage";
import {
  insertResellerClientSubmissionSchema,
  insertResellerManagedClientSchema,
  insertResellerOnboardingProgressSchema,
  insertResellerGovernanceConfigSchema,
  insertResellerClientHealthSnapshotSchema,
  insertResellerAuditorAccessSchema,
  insertResellerAuditorActivitySchema,
} from "@shared/schema";
import { logger } from "../logger";

export function registerResellerRoutes(app: Express): void {
  logger.info("[Routes] Registering reseller routes");

  // ==================== PUBLIC ROUTES ====================

  // Public: Validate partner code
  app.get("/api/reseller/validate-partner/:code", async (req: Request, res: Response) => {
    try {
      const { code } = req.params;
      const partner = await storage.getResellerPartnerByCode(code.toUpperCase());
      
      if (!partner) {
        return res.status(404).json({ valid: false, error: "Partner code not found" });
      }
      
      if (!partner.isActive) {
        return res.status(400).json({ valid: false, error: "Partner code is no longer active" });
      }
      
      res.json({
        valid: true,
        partner: {
          id: partner.id,
          companyName: partner.companyName,
          partnerCode: partner.partnerCode,
          tier: partner.tier,
          discountPercentage: partner.discountPercentage,
        }
      });
    } catch (error) {
      logger.error("Error validating partner code:", error);
      res.status(500).json({ valid: false, error: "Failed to validate partner code" });
    }
  });

  // ==================== CLIENT SUBMISSION ROUTES ====================

  // Authenticated: Create new client submission (resellers and admins only)
  app.post("/api/reseller/clients", isAuthenticated, requireRole("reseller", "halogate_admin", "halogate_support"), validateBody(insertResellerClientSubmissionSchema), async (req: Request, res: Response) => {
    try {
      const partner = await storage.getResellerPartnerByCode(req.body.resellerPartnerCode);
      if (!partner) {
        return res.status(404).json({ error: "Partner profile not found" });
      }
      
      const submissions = await storage.getResellerClientSubmissionsByPartner(partner.id);
      res.json(submissions);
    } catch (error) {
      logger.error("Error fetching reseller client submissions:", error);
      res.status(500).json({ error: "Failed to fetch client submissions" });
    }
  });

  // ==================== MANAGED CLIENT CRUD ROUTES ====================

  // GET /api/reseller/clients - List managed clients for reseller
  app.get("/api/reseller/clients", isAuthenticated, requireRole("reseller", "halogate_admin", "halogate_support"), asyncHandler(async (req: Request, res: Response) => {
    const user = req.user as any;
    const resellerId = user.resellerPartnerId || req.query.resellerId as string;
    if (!resellerId) {
      res.status(400).json({ error: "Reseller ID is required" });
      return;
    }
    const clients = await storage.getResellerManagedClients(resellerId);
    res.json(clients);
  }));

  // POST /api/reseller/clients - Create managed client
  app.post("/api/reseller/clients", isAuthenticated, requireRole("reseller", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const parsed = insertResellerManagedClientSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid request", details: parsed.error.errors });
      return;
    }
    const client = await storage.createResellerManagedClient(parsed.data);
    res.status(201).json(client);
  }));

  // GET /api/reseller/clients/:id - Get managed client by ID
  app.get("/api/reseller/clients/:id", isAuthenticated, requireRole("reseller", "halogate_admin", "halogate_support"), asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const client = await storage.getResellerManagedClient(id);
    if (!client) {
      res.status(404).json({ error: "Client not found" });
      return;
    }
    res.json(client);
  }));

  // PATCH /api/reseller/clients/:id - Update managed client
  app.patch("/api/reseller/clients/:id", isAuthenticated, requireRole("reseller", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const client = await storage.updateResellerManagedClient(id, req.body);
    if (!client) {
      res.status(404).json({ error: "Client not found" });
      return;
    }
    res.json(client);
  }));

  // DELETE /api/reseller/clients/:id - Delete managed client
  app.delete("/api/reseller/clients/:id", isAuthenticated, requireRole("reseller", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const success = await storage.deleteResellerManagedClient(id);
    if (!success) {
      res.status(404).json({ error: "Client not found" });
      return;
    }
    res.status(204).send();
  }));

  // ==================== ONBOARDING PROGRESS ROUTES ====================

  // GET /api/reseller/clients/:id/onboarding - Get onboarding progress
  app.get("/api/reseller/clients/:id/onboarding", isAuthenticated, requireRole("reseller", "halogate_admin", "halogate_support"), asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const progress = await storage.getResellerOnboardingProgress(id);
    res.json(progress);
  }));

  // POST /api/reseller/clients/:id/onboarding - Create onboarding progress item
  app.post("/api/reseller/clients/:id/onboarding", isAuthenticated, requireRole("reseller", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const parsed = insertResellerOnboardingProgressSchema.safeParse({ ...req.body, clientId: id });
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid request", details: parsed.error.errors });
      return;
    }
    const item = await storage.createResellerOnboardingProgress(parsed.data);
    res.status(201).json(item);
  }));

  // PATCH /api/reseller/clients/:id/onboarding/:itemId - Update onboarding progress item
  app.patch("/api/reseller/clients/:id/onboarding/:itemId", isAuthenticated, requireRole("reseller", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const { itemId } = req.params;
    const item = await storage.updateResellerOnboardingProgress(itemId, req.body);
    if (!item) {
      res.status(404).json({ error: "Onboarding item not found" });
      return;
    }
    res.json(item);
  }));

  // PUT /api/reseller/clients/:id/onboarding - Upsert onboarding progress
  app.put("/api/reseller/clients/:id/onboarding", isAuthenticated, requireRole("reseller", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { phaseId, stepId, stepTitle, isCompleted, notes } = req.body;
    
    if (!phaseId || !stepId || !stepTitle || typeof isCompleted !== 'boolean') {
      res.status(400).json({ error: "Invalid request", details: "phaseId, stepId, stepTitle, and isCompleted are required" });
      return;
    }
    
    const client = await storage.getResellerManagedClient(id);
    if (!client) {
      res.status(404).json({ error: "Client not found" });
      return;
    }
    
    const item = await storage.upsertResellerOnboardingProgress(id, client.resellerId, {
      phaseId,
      stepId,
      stepTitle,
      isCompleted,
      notes,
    });
    res.json(item);
  }));

  // ==================== GOVERNANCE CONFIG ROUTES ====================

  // GET /api/reseller/clients/:id/governance - Get governance configs
  app.get("/api/reseller/clients/:id/governance", isAuthenticated, requireRole("reseller", "halogate_admin", "halogate_support"), asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const configs = await storage.getResellerGovernanceConfigs(id);
    res.json(configs);
  }));

  // GET /api/reseller/clients/:id/governance/active - Get active governance config
  app.get("/api/reseller/clients/:id/governance/active", isAuthenticated, requireRole("reseller", "halogate_admin", "halogate_support"), asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const config = await storage.getActiveResellerGovernanceConfig(id);
    if (!config) {
      res.status(404).json({ error: "No active governance config found" });
      return;
    }
    res.json(config);
  }));

  // POST /api/reseller/clients/:id/governance - Create governance config
  app.post("/api/reseller/clients/:id/governance", isAuthenticated, requireRole("reseller", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const parsed = insertResellerGovernanceConfigSchema.safeParse({ ...req.body, clientId: id });
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid request", details: parsed.error.errors });
      return;
    }
    const config = await storage.createResellerGovernanceConfig(parsed.data);
    res.status(201).json(config);
  }));

  // PATCH /api/reseller/clients/:id/governance/:configId - Update governance config
  app.patch("/api/reseller/clients/:id/governance/:configId", isAuthenticated, requireRole("reseller", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const { configId } = req.params;
    const config = await storage.updateResellerGovernanceConfig(configId, req.body);
    if (!config) {
      res.status(404).json({ error: "Governance config not found" });
      return;
    }
    res.json(config);
  }));

  // PUT /api/reseller/clients/:id/governance - Update active governance config with version tracking (optimistic concurrency)
  app.put("/api/reseller/clients/:id/governance", isAuthenticated, requireRole("reseller", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { version, ...configData } = req.body;

    const existingConfig = await storage.getActiveResellerGovernanceConfig(id);
    
    if (!existingConfig) {
      const parsed = insertResellerGovernanceConfigSchema.safeParse({ ...configData, clientId: id });
      if (!parsed.success) {
        res.status(400).json({ error: "Invalid request", details: parsed.error.errors });
        return;
      }
      const newConfig = await storage.createResellerGovernanceConfig(parsed.data);
      res.status(201).json(newConfig);
      return;
    }

    if (version !== undefined && existingConfig.version !== version) {
      res.status(409).json({ 
        error: "Version conflict", 
        message: "The configuration has been modified by another user",
        currentVersion: existingConfig.version,
        yourVersion: version
      });
      return;
    }

    const updatedConfig = await storage.updateResellerGovernanceConfig(existingConfig.id, {
      ...configData,
      version: (existingConfig.version || 0) + 1,
    });

    if (!updatedConfig) {
      res.status(404).json({ error: "Governance config not found" });
      return;
    }
    res.json(updatedConfig);
  }));

  // ==================== HEALTH SNAPSHOT ROUTES ====================

  // GET /api/reseller/clients/:id/health - Get health snapshots
  app.get("/api/reseller/clients/:id/health", isAuthenticated, requireRole("reseller", "halogate_admin", "halogate_support"), asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const snapshots = await storage.getResellerClientHealthSnapshots(id);
    res.json(snapshots);
  }));

  // GET /api/reseller/clients/:id/health/latest - Get latest health snapshot
  app.get("/api/reseller/clients/:id/health/latest", isAuthenticated, requireRole("reseller", "halogate_admin", "halogate_support"), asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const snapshot = await storage.getLatestResellerClientHealthSnapshot(id);
    if (!snapshot) {
      res.status(404).json({ error: "No health snapshots found" });
      return;
    }
    res.json(snapshot);
  }));

  // POST /api/reseller/clients/:id/health - Create health snapshot
  app.post("/api/reseller/clients/:id/health", isAuthenticated, requireRole("reseller", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const parsed = insertResellerClientHealthSnapshotSchema.safeParse({ ...req.body, clientId: id });
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid request", details: parsed.error.errors });
      return;
    }
    const snapshot = await storage.createResellerClientHealthSnapshot(parsed.data);
    res.status(201).json(snapshot);
  }));

  // ==================== AUDITOR ACCESS ROUTES ====================

  // GET /api/reseller/clients/:id/auditors - Get auditor access list
  app.get("/api/reseller/clients/:id/auditors", isAuthenticated, requireRole("reseller", "halogate_admin", "halogate_support"), asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const auditors = await storage.getResellerAuditorAccessList(id);
    res.json(auditors);
  }));

  // POST /api/reseller/clients/:id/auditors - Grant auditor access
  app.post("/api/reseller/clients/:id/auditors", isAuthenticated, requireRole("reseller", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const user = req.user as any;
    const parsed = insertResellerAuditorAccessSchema.safeParse({ 
      ...req.body, 
      clientId: id,
      grantedBy: user.id || req.body.grantedBy
    });
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid request", details: parsed.error.errors });
      return;
    }
    const access = await storage.createResellerAuditorAccess(parsed.data);
    res.status(201).json(access);
  }));

  // GET /api/reseller/clients/:id/auditors/:accessId - Get auditor access
  app.get("/api/reseller/clients/:id/auditors/:accessId", isAuthenticated, requireRole("reseller", "halogate_admin", "halogate_support"), asyncHandler(async (req: Request, res: Response) => {
    const { accessId } = req.params;
    const access = await storage.getResellerAuditorAccess(accessId);
    if (!access) {
      res.status(404).json({ error: "Auditor access not found" });
      return;
    }
    res.json(access);
  }));

  // PATCH /api/reseller/clients/:id/auditors/:accessId - Update auditor access
  app.patch("/api/reseller/clients/:id/auditors/:accessId", isAuthenticated, requireRole("reseller", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const { accessId } = req.params;
    const access = await storage.updateResellerAuditorAccess(accessId, req.body);
    if (!access) {
      res.status(404).json({ error: "Auditor access not found" });
      return;
    }
    res.json(access);
  }));

  // DELETE /api/reseller/clients/:id/auditors/:accessId - Revoke auditor access
  app.delete("/api/reseller/clients/:id/auditors/:accessId", isAuthenticated, requireRole("reseller", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const { accessId } = req.params;
    const user = req.user as any;
    const access = await storage.revokeResellerAuditorAccess(accessId, user.id);
    if (!access) {
      res.status(404).json({ error: "Auditor access not found" });
      return;
    }
    res.json(access);
  }));

  // ==================== AUDITOR ACTIVITY ROUTES ====================

  // GET /api/reseller/clients/:id/auditor-activity - Get auditor activity logs
  app.get("/api/reseller/clients/:id/auditor-activity", isAuthenticated, requireRole("reseller", "halogate_admin", "halogate_support"), asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const activity = await storage.getResellerAuditorActivity(id);
    res.json(activity);
  }));

  // POST /api/reseller/clients/:id/auditor-activity - Log auditor activity
  app.post("/api/reseller/clients/:id/auditor-activity", isAuthenticated, requireRole("reseller", "halogate_admin"), asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const parsed = insertResellerAuditorActivitySchema.safeParse({ ...req.body, clientId: id });
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid request", details: parsed.error.errors });
      return;
    }
    const activity = await storage.createResellerAuditorActivity(parsed.data);
    res.status(201).json(activity);
  }));

  logger.info("[Routes] Reseller routes registered successfully");
}
