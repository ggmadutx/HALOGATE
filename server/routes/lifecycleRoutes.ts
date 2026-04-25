import type { Express, Request, Response } from "express";
import { z } from "zod";
import { logger } from "../logger";
import { storage } from "../storage";
import { asyncHandler } from "../asyncHandler";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { createValidateBody as validateBody } from "../security/inputValidation";
import { getSecureOrgProfileId } from "../lib/secureOrgProfile";
import {
  createBillingAccountForOrg,
  ensureBillingAccountExists,
} from "../services/billingAccountService";
import { seedDataForOrg } from "../seeds/enterpriseSeedData";

const orgProfileCreateSchema = z.object({
  name: z.string().min(1, "Organization name is required").max(255),
  description: z.string().max(5000).optional(),
  industry: z.string().max(100).optional(),
  size: z.string().max(50).optional(),
  companyType: z.string().max(100).optional(),
  headquarters: z.string().max(255).optional(),
  blockchainTypes: z.array(z.string().max(50)).optional(),
  primaryChains: z.array(z.string().max(100)).optional(),
  blockchains: z.array(z.string().max(100)).optional(),
  transactionVolumeMonthly: z.string().max(100).optional(),
  transactionVolume: z.string().max(100).optional(),
  walletTypes: z.array(z.string().max(100)).optional(),
  smartContractsDeployed: z.boolean().optional(),
  nftActivities: z.boolean().optional(),
  jurisdictions: z.array(z.string().max(100)).optional(),
  regulations: z.array(z.string().max(100)).optional(),
  existingCertifications: z.array(z.string().max(100)).optional(),
  certifications: z.array(z.string().max(100)).optional(),
  dataCategories: z.array(z.string().max(100)).optional(),
  processingPurposes: z.array(z.string().max(100)).optional(),
  dataSubjectTypes: z.array(z.string().max(100)).optional(),
  piiVolume: z.string().max(100).optional(),
  crossBorderTransfers: z.boolean().optional(),
  thirdPartyDataSharing: z.boolean().optional(),
  riskAppetite: z.string().max(50).optional(),
  riskTolerance: z.string().max(50).optional(),
  currentMaturityLevel: z.string().max(50).optional(),
  targetMaturityLevel: z.string().max(50).optional(),
  priorityAreas: z.array(z.string().max(100)).optional(),
});

const orgProfileUpdateSchema = orgProfileCreateSchema.partial();

const lifecycleTaskCreateSchema = z.object({
  orgProfileId: z.string().min(1).max(255),
  title: z.string().min(1, "Task title is required").max(500),
  description: z.string().max(5000).optional(),
  type: z.string().max(100).optional(),
  status: z.string().max(50).optional(),
  priority: z.string().max(50).optional(),
  dueDate: z.string().optional(),
  assignedTo: z.string().max(255).optional(),
});

const lifecycleTaskUpdateSchema = lifecycleTaskCreateSchema.partial();

const automationRuleCreateSchema = z.object({
  name: z.string().min(1, "Rule name is required").max(255),
  description: z.string().max(5000).optional(),
  trigger: z.string().max(100).optional(),
  triggerConfig: z.record(z.unknown()).optional(),
  actions: z.array(z.record(z.unknown())).optional(),
  isActive: z.boolean().optional(),
  conditions: z.record(z.unknown()).optional(),
});

const automationRuleUpdateSchema = automationRuleCreateSchema.partial();

const lifecycleCheckpointUpdateSchema = z.object({
  status: z.string().max(50).optional(),
  completedAt: z.string().optional(),
  notes: z.string().max(5000).optional(),
  verifiedBy: z.string().max(255).optional(),
});

export function registerLifecycleRoutes(app: Express) {
  app.get(
    "/api/lifecycle/org-profiles",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const profiles = await storage.getOrgProfiles();
        res.json(profiles);
      } catch (error) {
        logger.error("Error fetching org profiles:", error);
        res.status(500).json({ error: "Failed to fetch org profiles" });
      }
    }),
  );

  app.get(
    "/api/lifecycle/org-profiles/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const profile = await storage.getOrgProfile(req.params.id);
        if (!profile) {
          return res.status(404).json({ error: "Org profile not found" });
        }
        const isPlatformAdmin =
          (req as any).user?.role === "halogate_admin" || (req as any).user?.isPlatformAdmin;
        const userOrgId = getSecureOrgProfileId(req);
        if (!isPlatformAdmin && userOrgId && profile.id !== userOrgId) {
          return res.status(403).json({ error: "Access denied" });
        }
        res.json(profile);
      } catch (error) {
        logger.error("Error fetching org profile:", error);
        res.status(500).json({ error: "Failed to fetch org profile" });
      }
    }),
  );

  app.post(
    "/api/lifecycle/org-profiles",
    isAuthenticated,
    validateBody(orgProfileCreateSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const userId = (req.user as any)?.claims?.sub;
        const data = req.body;

        const profileData = {
          name: data.name,
          description: data.description,
          industry: data.industry || data.companyType,
          size: data.size,
          companyType: data.companyType,
          headquarters: data.headquarters,

          blockchainTypes: data.blockchainTypes || ["public"],
          primaryChains: data.blockchains || data.primaryChains,
          transactionVolume: data.transactionVolumeMonthly || data.transactionVolume,
          walletTypes: data.walletTypes,
          smartContractsDeployed: data.smartContractsDeployed,
          nftActivities: data.nftActivities,

          jurisdictions: data.jurisdictions,
          regulations: data.regulations,
          certifications: data.existingCertifications || data.certifications,

          dataCategories: data.dataCategories,
          processingPurposes: data.processingPurposes || ["transaction_processing"],
          dataSubjectTypes: data.dataSubjectTypes || ["customers"],
          piiVolume: data.piiVolume,
          crossBorderTransfers: data.crossBorderTransfers,
          thirdPartyDataSharing: data.thirdPartyDataSharing,

          riskTolerance: data.riskAppetite || data.riskTolerance,
          currentMaturityLevel: data.currentMaturityLevel,
          targetMaturityLevel: data.targetMaturityLevel,
          priorityAreas: data.priorityAreas,

          createdBy: userId,
        };

        const profile = await storage.createOrgProfile(profileData);

        try {
          await createBillingAccountForOrg(profile.id, profile.subscriptionTier, profile.name);
        } catch (billingError) {
          logger.error(
            "[Onboarding] Billing account creation failed but org creation succeeded:",
            billingError,
          );
        }

        if (userId) {
          const creatingUser = await storage.getUser(userId);
          const isPlatformAdmin =
            creatingUser?.role === "halogate_admin" || creatingUser?.role === "halogate_support";

          if (isPlatformAdmin) {
            logger.info(
              `[Onboarding] Skipping user assignment - creator is platform admin (${creatingUser?.role})`,
            );
          } else {
            logger.info(
              `[Onboarding] Setting role to admin for user: ${userId}, orgProfile: ${profile.id}`,
            );
            const updatedUser = await storage.updateUser(userId, {
              orgProfileId: profile.id,
              role: "admin",
            });
            logger.info(
              `[Onboarding] User updated:`,
              updatedUser ? `role=${updatedUser.role}` : "failed",
            );
          }

          try {
            logger.info(`[Onboarding] Starting data seeding for org: ${profile.id}`);
            await seedDataForOrg(profile.id, userId, storage);
            logger.info(`[Onboarding] Data seeding completed successfully for org: ${profile.id}`);
          } catch (seedError) {
            logger.error(
              "[Onboarding] Data seeding failed but profile creation completed:",
              seedError,
            );
          }
        } else {
          logger.warn("[Onboarding] No userId available - cannot assign admin role");
        }

        res.status(201).json(profile);
      } catch (error) {
        logger.error("Error creating org profile:", error);
        res.status(500).json({ error: "Failed to create org profile" });
      }
    }),
  );

  app.patch(
    "/api/lifecycle/org-profiles/:id",
    isAuthenticated,
    validateBody(orgProfileUpdateSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const isPlatformAdmin =
          (req as any).user?.role === "halogate_admin" || (req as any).user?.isPlatformAdmin;
        const userOrgId = getSecureOrgProfileId(req);
        if (!isPlatformAdmin && userOrgId && req.params.id !== userOrgId) {
          return res.status(403).json({ error: "Access denied" });
        }
        const profile = await storage.updateOrgProfile(req.params.id, req.body);
        if (!profile) {
          return res.status(404).json({ error: "Org profile not found" });
        }
        res.json(profile);
      } catch (error) {
        logger.error("Error updating org profile:", error);
        res.status(500).json({ error: "Failed to update org profile" });
      }
    }),
  );

  app.post(
    "/api/lifecycle/org-profiles/:id/complete-onboarding",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const userId = (req.user as any)?.claims?.sub;
        if (!userId) {
          return res.status(401).json({ error: "User not authenticated" });
        }
        const isPlatformAdmin =
          (req as any).user?.role === "halogate_admin" || (req as any).user?.isPlatformAdmin;
        const userOrgId = getSecureOrgProfileId(req);
        if (!isPlatformAdmin && userOrgId && req.params.id !== userOrgId) {
          return res.status(403).json({ error: "Access denied" });
        }
        const profile = await storage.completeOnboarding(req.params.id, userId);
        if (!profile) {
          return res.status(404).json({ error: "Org profile not found" });
        }

        try {
          await ensureBillingAccountExists(profile.id);
        } catch (billingError) {
          logger.error("[Onboarding Complete] Billing account creation failed:", billingError);
        }

        res.json({ message: "Onboarding completed successfully", profile });
      } catch (error) {
        logger.error("Error completing onboarding:", error);
        res.status(500).json({ error: "Failed to complete onboarding" });
      }
    }),
  );

  app.get(
    "/api/lifecycle/tasks",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = getSecureOrgProfileId(req) || undefined;
        const tasks = await storage.getLifecycleTasks(orgProfileId);
        res.json(tasks);
      } catch (error) {
        logger.error("Error fetching lifecycle tasks:", error);
        res.status(500).json({ error: "Failed to fetch lifecycle tasks" });
      }
    }),
  );

  app.get(
    "/api/lifecycle/tasks/stage/:stage",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const tasks = await storage.getLifecycleTasksByStage(req.params.stage);
        res.json(tasks);
      } catch (error) {
        logger.error("Error fetching lifecycle tasks by stage:", error);
        res.status(500).json({ error: "Failed to fetch lifecycle tasks" });
      }
    }),
  );

  app.get(
    "/api/lifecycle/tasks/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const task = await storage.getLifecycleTask(req.params.id);
        if (!task) {
          return res.status(404).json({ error: "Lifecycle task not found" });
        }
        const userOrgId = getSecureOrgProfileId(req);
        if ((task as any).orgProfileId && userOrgId && (task as any).orgProfileId !== userOrgId) {
          return res.status(403).json({ error: "Access denied" });
        }
        res.json(task);
      } catch (error) {
        logger.error("Error fetching lifecycle task:", error);
        res.status(500).json({ error: "Failed to fetch lifecycle task" });
      }
    }),
  );

  app.post(
    "/api/lifecycle/tasks",
    isAuthenticated,
    validateBody(lifecycleTaskCreateSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const task = await storage.createLifecycleTask(req.body);
        res.status(201).json(task);
      } catch (error) {
        logger.error("Error creating lifecycle task:", error);
        res.status(500).json({ error: "Failed to create lifecycle task" });
      }
    }),
  );

  app.patch(
    "/api/lifecycle/tasks/:id",
    isAuthenticated,
    validateBody(lifecycleTaskUpdateSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const existingTask = await storage.getLifecycleTask(req.params.id);
        const userOrgId = getSecureOrgProfileId(req);
        if (
          existingTask &&
          (existingTask as any).orgProfileId &&
          userOrgId &&
          (existingTask as any).orgProfileId !== userOrgId
        ) {
          return res.status(403).json({ error: "Access denied" });
        }
        const task = await storage.updateLifecycleTask(req.params.id, req.body);
        if (!task) {
          return res.status(404).json({ error: "Lifecycle task not found" });
        }
        res.json(task);
      } catch (error) {
        logger.error("Error updating lifecycle task:", error);
        res.status(500).json({ error: "Failed to update lifecycle task" });
      }
    }),
  );

  app.post(
    "/api/lifecycle/tasks/:id/complete",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const userId = (req.user as any)?.claims?.sub;
        if (!userId) {
          return res.status(401).json({ error: "User not authenticated" });
        }
        const task = await storage.completeLifecycleTask(req.params.id, userId);
        if (!task) {
          return res.status(404).json({ error: "Lifecycle task not found" });
        }
        res.json({ message: "Task completed successfully", task });
      } catch (error) {
        logger.error("Error completing lifecycle task:", error);
        res.status(500).json({ error: "Failed to complete lifecycle task" });
      }
    }),
  );

  app.get(
    "/api/lifecycle/automation-rules",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const activeOnly = req.query.active === "true";
        const rules = activeOnly
          ? await storage.getActiveAutomationRules()
          : await storage.getAutomationRules();
        res.json(rules);
      } catch (error) {
        logger.error("Error fetching automation rules:", error);
        res.status(500).json({ error: "Failed to fetch automation rules" });
      }
    }),
  );

  app.get(
    "/api/lifecycle/automation-rules/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const rule = await storage.getAutomationRule(req.params.id);
        if (!rule) {
          return res.status(404).json({ error: "Automation rule not found" });
        }
        const userOrgId = getSecureOrgProfileId(req);
        if ((rule as any).orgProfileId && userOrgId && (rule as any).orgProfileId !== userOrgId) {
          return res.status(403).json({ error: "Access denied" });
        }
        res.json(rule);
      } catch (error) {
        logger.error("Error fetching automation rule:", error);
        res.status(500).json({ error: "Failed to fetch automation rule" });
      }
    }),
  );

  app.post(
    "/api/lifecycle/automation-rules",
    isAuthenticated,
    requireRole("admin"),
    validateBody(automationRuleCreateSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const userId = (req.user as any)?.claims?.sub;
        const rule = await storage.createAutomationRule({ ...req.body, createdBy: userId });
        res.status(201).json(rule);
      } catch (error) {
        logger.error("Error creating automation rule:", error);
        res.status(500).json({ error: "Failed to create automation rule" });
      }
    }),
  );

  app.patch(
    "/api/lifecycle/automation-rules/:id",
    isAuthenticated,
    requireRole("admin"),
    validateBody(automationRuleUpdateSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const existingRule = await storage.getAutomationRule(req.params.id);
        const userOrgId = getSecureOrgProfileId(req);
        if (
          existingRule &&
          (existingRule as any).orgProfileId &&
          userOrgId &&
          (existingRule as any).orgProfileId !== userOrgId
        ) {
          return res.status(403).json({ error: "Access denied" });
        }
        const rule = await storage.updateAutomationRule(req.params.id, req.body);
        if (!rule) {
          return res.status(404).json({ error: "Automation rule not found" });
        }
        res.json(rule);
      } catch (error) {
        logger.error("Error updating automation rule:", error);
        res.status(500).json({ error: "Failed to update automation rule" });
      }
    }),
  );

  app.post(
    "/api/lifecycle/automation-rules/seed",
    isAuthenticated,
    requireRole("admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const rules = await storage.seedDefaultAutomationRules();
        res.json({
          message: "Default automation rules seeded successfully",
          count: rules.length,
          rules,
        });
      } catch (error) {
        logger.error("Error seeding automation rules:", error);
        res.status(500).json({ error: "Failed to seed automation rules" });
      }
    }),
  );

  app.get(
    "/api/lifecycle/checkpoints/:orgProfileId",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const userOrgId = getSecureOrgProfileId(req);
        if (userOrgId && req.params.orgProfileId !== userOrgId) {
          return res.status(403).json({ error: "Access denied" });
        }
        const checkpoints = await storage.getLifecycleCheckpoints(req.params.orgProfileId);
        res.json(checkpoints);
      } catch (error) {
        logger.error("Error fetching lifecycle checkpoints:", error);
        res.status(500).json({ error: "Failed to fetch lifecycle checkpoints" });
      }
    }),
  );

  app.patch(
    "/api/lifecycle/checkpoints/:id",
    isAuthenticated,
    validateBody(lifecycleCheckpointUpdateSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const checkpoint = await storage.updateLifecycleCheckpoint(req.params.id, req.body);
        if (!checkpoint) {
          return res.status(404).json({ error: "Lifecycle checkpoint not found" });
        }
        res.json(checkpoint);
      } catch (error) {
        logger.error("Error updating lifecycle checkpoint:", error);
        res.status(500).json({ error: "Failed to update lifecycle checkpoint" });
      }
    }),
  );

  app.get(
    "/api/lifecycle/dashboard/:orgProfileId",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const dashboard = await storage.getLifecycleDashboard(req.params.orgProfileId);
        res.json(dashboard);
      } catch (error) {
        logger.error("Error fetching lifecycle dashboard:", error);
        res.status(500).json({ error: "Failed to fetch lifecycle dashboard" });
      }
    }),
  );
}
