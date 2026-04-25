import type { Express, Request, Response } from "express";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { asyncHandler } from "../asyncHandler";
import { storage } from "../storage";
import {
  insertResellerManagedClientSchema,
  insertResellerOnboardingProgressSchema,
  insertResellerGovernanceConfigSchema,
  insertResellerClientHealthSnapshotSchema,
  insertResellerAuditorAccessSchema,
  insertResellerAuditorActivitySchema,
} from "@shared/schema";

export function registerResellerClientManagementRoutes(app: Express): void {
  // ===== Reseller Domain - Client Management Routes =====

  app.get(
    "/api/reseller/clients",
    isAuthenticated,
    requireRole("reseller", "halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const resellerId = user.resellerPartnerId || (req.query.resellerId as string);
      if (!resellerId) {
        res.status(400).json({ error: "Reseller ID is required" });
        return;
      }
      const clients = await storage.getResellerManagedClients(resellerId);
      res.json(clients);
    }),
  );
  app.get(
    "/api/reseller/clients/:id",
    isAuthenticated,
    requireRole("reseller", "halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const client = await storage.getResellerManagedClient(id);
      if (!client) {
        res.status(404).json({ error: "Client not found" });
        return;
      }
      res.json(client);
    }),
  );

  app.patch(
    "/api/reseller/clients/:id",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const client = await storage.updateResellerManagedClient(id, req.body);
      if (!client) {
        res.status(404).json({ error: "Client not found" });
        return;
      }
      res.json(client);
    }),
  );

  app.delete(
    "/api/reseller/clients/:id",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const success = await storage.deleteResellerManagedClient(id);
      if (!alert) {
        res.status(404).json({ error: "Client not found" });
        return;
      }
      res.status(204).send();
    }),
  );

  app.get(
    "/api/reseller/clients/:id/onboarding",
    isAuthenticated,
    requireRole("reseller", "halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const progress = await storage.getResellerOnboardingProgress(id);
      res.json(progress);
    }),
  );

  app.post(
    "/api/reseller/clients/:id/onboarding",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const parsed = insertResellerOnboardingProgressSchema.safeParse({
        ...req.body,
        clientId: id,
      });
      if (!parsed.success) {
        res.status(400).json({ error: "Invalid request", details: parsed.error.errors });
        return;
      }
      const item = await storage.createResellerOnboardingProgress(parsed.data);
      res.status(201).json(item);
    }),
  );

  app.patch(
    "/api/reseller/clients/:id/onboarding/:itemId",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const { itemId } = req.params;
      const item = await storage.updateResellerOnboardingProgress(itemId, req.body);
      if (!item) {
        res.status(404).json({ error: "Onboarding item not found" });
        return;
      }
      res.json(item);
    }),
  );

  app.put(
    "/api/reseller/clients/:id/onboarding",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const { phaseId, stepId, stepTitle, isCompleted, notes } = req.body;

      if (!phaseId || !stepId || !stepTitle || typeof isCompleted !== "boolean") {
        res
          .status(400)
          .json({
            error: "Invalid request",
            details: "phaseId, stepId, stepTitle, and isCompleted are required",
          });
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
    }),
  );

  app.get(
    "/api/reseller/clients/:id/governance",
    isAuthenticated,
    requireRole("reseller", "halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const configs = await storage.getResellerGovernanceConfigs(id);
      res.json(configs);
    }),
  );

  app.get(
    "/api/reseller/clients/:id/governance/active",
    isAuthenticated,
    requireRole("reseller", "halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const config = await storage.getActiveResellerGovernanceConfig(id);
      if (!config) {
        res.status(404).json({ error: "No active governance config found" });
        return;
      }
      res.json(config);
    }),
  );

  app.post(
    "/api/reseller/clients/:id/governance",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const parsed = insertResellerGovernanceConfigSchema.safeParse({ ...req.body, clientId: id });
      if (!parsed.success) {
        res.status(400).json({ error: "Invalid request", details: parsed.error.errors });
        return;
      }
      const config = await storage.createResellerGovernanceConfig(parsed.data);
      res.status(201).json(config);
    }),
  );

  app.patch(
    "/api/reseller/clients/:id/governance/:configId",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const { configId } = req.params;
      const config = await storage.updateResellerGovernanceConfig(configId, req.body);
      if (!config) {
        res.status(404).json({ error: "Governance config not found" });
        return;
      }
      res.json(config);
    }),
  );

  app.put(
    "/api/reseller/clients/:id/governance",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const { version, ...configData } = req.body;

      const existingConfig = await storage.getActiveResellerGovernanceConfig(id);

      if (!existingConfig) {
        const parsed = insertResellerGovernanceConfigSchema.safeParse({
          ...configData,
          clientId: id,
        });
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
          yourVersion: version,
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
    }),
  );

  app.get(
    "/api/reseller/clients/:id/health",
    isAuthenticated,
    requireRole("reseller", "halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const snapshots = await storage.getResellerClientHealthSnapshots(id);
      res.json(snapshots);
    }),
  );

  app.get(
    "/api/reseller/clients/:id/health/latest",
    isAuthenticated,
    requireRole("reseller", "halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const snapshot = await storage.getLatestResellerClientHealthSnapshot(id);
      if (!snapshot) {
        res.status(404).json({ error: "No health snapshots found" });
        return;
      }
      res.json(snapshot);
    }),
  );

  app.post(
    "/api/reseller/clients/:id/health",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const parsed = insertResellerClientHealthSnapshotSchema.safeParse({
        ...req.body,
        clientId: id,
      });
      if (!parsed.success) {
        res.status(400).json({ error: "Invalid request", details: parsed.error.errors });
        return;
      }
      const snapshot = await storage.createResellerClientHealthSnapshot(parsed.data);
      res.status(201).json(snapshot);
    }),
  );

  app.get(
    "/api/reseller/clients/:id/auditors",
    isAuthenticated,
    requireRole("reseller", "halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const auditors = await storage.getResellerAuditorAccessList(id);
      res.json(auditors);
    }),
  );

  app.post(
    "/api/reseller/clients/:id/auditors",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const user = req.user as any;
      const parsed = insertResellerAuditorAccessSchema.safeParse({
        ...req.body,
        clientId: id,
        grantedBy: user.id || req.body.grantedBy,
      });
      if (!parsed.success) {
        res.status(400).json({ error: "Invalid request", details: parsed.error.errors });
        return;
      }
      const access = await storage.createResellerAuditorAccess(parsed.data);
      res.status(201).json(access);
    }),
  );

  app.get(
    "/api/reseller/clients/:id/auditors/:accessId",
    isAuthenticated,
    requireRole("reseller", "halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const { accessId } = req.params;
      const access = await storage.getResellerAuditorAccess(accessId);
      if (!access) {
        res.status(404).json({ error: "Auditor access not found" });
        return;
      }
      res.json(access);
    }),
  );

  app.patch(
    "/api/reseller/clients/:id/auditors/:accessId",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const { accessId } = req.params;
      const access = await storage.updateResellerAuditorAccess(accessId, req.body);
      if (!access) {
        res.status(404).json({ error: "Auditor access not found" });
        return;
      }
      res.json(access);
    }),
  );

  app.delete(
    "/api/reseller/clients/:id/auditors/:accessId",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const { accessId } = req.params;
      const user = req.user as any;
      const access = await storage.revokeResellerAuditorAccess(accessId, user.id);
      if (!access) {
        res.status(404).json({ error: "Auditor access not found" });
        return;
      }
      res.json(access);
    }),
  );

  app.get(
    "/api/reseller/clients/:id/auditor-activity",
    isAuthenticated,
    requireRole("reseller", "halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const activity = await storage.getResellerAuditorActivity(id);
      res.json(activity);
    }),
  );

  app.post(
    "/api/reseller/clients/:id/auditor-activity",
    isAuthenticated,
    requireRole("reseller", "halogate_admin"),
    asyncHandler(async (req: Request, res: Response) => {
      const { id } = req.params;
      const parsed = insertResellerAuditorActivitySchema.safeParse({ ...req.body, clientId: id });
      if (!parsed.success) {
        res.status(400).json({ error: "Invalid request", details: parsed.error.errors });
        return;
      }
      const activity = await storage.createResellerAuditorActivity(parsed.data);
      res.status(201).json(activity);
    }),
  );

  // HIPAA Readiness aggregated view for reseller's healthcare clients
  app.get(
    "/api/reseller/hipaa-readiness",
    isAuthenticated,
    requireRole("reseller", "halogate_admin", "halogate_support"),
    asyncHandler(async (req: Request, res: Response) => {
      const user = req.user as any;
      const resellerId = user.resellerPartnerId || (req.query.resellerId as string);
      if (!resellerId) {
        res.status(400).json({ error: "Reseller ID is required" });
        return;
      }

      const clients = await storage.getResellerManagedClients(resellerId);
      const now = new Date();

      const readiness = await Promise.all(
        clients.map(async (client) => {
          const snapshot = await storage.getLatestResellerClientHealthSnapshot(client.id);
          const hasHipaa = (client.selectedFrameworks || []).some((f: string) =>
            f.toUpperCase().includes("HIPAA"),
          );

          // Derive BAA status from contract end date
          let baaStatus: "current" | "expiring_soon" | "expired" | "not_signed" = "not_signed";
          if (client.contractEndDate) {
            const end = new Date(client.contractEndDate);
            const daysUntilEnd = (end.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
            if (daysUntilEnd < 0) baaStatus = "expired";
            else if (daysUntilEnd < 30) baaStatus = "expiring_soon";
            else baaStatus = "current";
          } else if (client.contractStartDate) {
            // Has a start date but no end date — treat as current (open-ended)
            baaStatus = "current";
          }

          // Compute safeguard sub-scores from snapshot
          // policyCompliance → admin, openFindings inversely affects physical, controlImplementation → technical
          const adminScore = snapshot?.policyCompliance ?? (hasHipaa ? 70 : 50);
          const technicalScore = snapshot?.controlImplementation ?? (hasHipaa ? 70 : 50);
          const physicalScore = snapshot
            ? Math.max(
                0,
                100 - (snapshot.openFindings || 0) * 5 - (snapshot.criticalFindings || 0) * 10,
              )
            : hasHipaa
              ? 70
              : 50;

          return {
            clientId: client.id,
            clientName: client.clientName,
            tier: client.clientType || "Standard",
            status: client.status || "onboarding",
            hasHipaaFramework: hasHipaa,
            selectedFrameworks: client.selectedFrameworks || [],
            overallScore: snapshot?.overallScore ?? (hasHipaa ? 65 : 0),
            safeguardScores: {
              admin: Math.min(100, adminScore),
              physical: Math.min(100, physicalScore),
              technical: Math.min(100, technicalScore),
            },
            trainingRate: snapshot?.trainingCompletion ?? (hasHipaa ? 70 : 0),
            openFindings: snapshot?.openFindings ?? 0,
            criticalFindings: snapshot?.criticalFindings ?? 0,
            overdueItems: snapshot?.overdueItems ?? 0,
            baaStatus,
            lastSnapshotDate: snapshot?.snapshotDate
              ? new Date(snapshot.snapshotDate).toISOString().split("T")[0]
              : null,
            contractStartDate: client.contractStartDate
              ? new Date(client.contractStartDate).toISOString().split("T")[0]
              : null,
            contractEndDate: client.contractEndDate
              ? new Date(client.contractEndDate).toISOString().split("T")[0]
              : null,
          };
        }),
      );

      res.json(readiness);
    }),
  );
}
