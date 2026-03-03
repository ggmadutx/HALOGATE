/**
 * Privacy Lifecycle Orchestrator Routes
 * 
 * Handles privacy program lifecycle management:
 * - Organization profiles (CRUD, onboarding)
 * - Privacy program generation
 * - One-click provisioning
 * - Lifecycle tasks management
 * - Automation rules
 * - Lifecycle checkpoints
 * - Dashboard
 */

import type { Express, Request, Response } from "express";
import { storage } from "../storage";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { generatePrivacyProgram } from "../programGenerator";
import { createBillingAccountForOrg } from "../services/billingAccountService";
import { seedDataForOrg } from "../enterprise-seed-data";
import { logger } from "../logger";
import { db } from "../db";
import { lifecycleTasks } from "@shared/schema";
import { eq, and, ne, gte, lte, inArray, asc, sql } from "drizzle-orm";
import { phase2AutomationService } from "../services/phase2AutomationService";

export function registerLifecycleRoutes(app: Express): void {
  logger.info("[Routes] Registering lifecycle routes");

  // ============================================
  // PRIVACY LIFECYCLE ORCHESTRATOR ROUTES
  // ============================================

  // Org Profiles
  app.get("/api/lifecycle/org-profiles", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const profiles = await storage.getOrgProfiles();
      res.json(profiles);
    } catch (error) {
      logger.error("Error fetching org profiles:", error);
      res.status(500).json({ error: "Failed to fetch org profiles" });
    }
  });

  app.get("/api/lifecycle/org-profiles/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const profile = await storage.getOrgProfile(req.params.id);
      if (!profile) {
        return res.status(404).json({ error: "Org profile not found" });
      }
      res.json(profile);
    } catch (error) {
      logger.error("Error fetching org profile:", error);
      res.status(500).json({ error: "Failed to fetch org profile" });
    }
  });

  app.post("/api/lifecycle/org-profiles", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const data = req.body;
      
      // Map form data to schema fields
      const profileData = {
        name: data.name,
        description: data.description,
        industry: data.industry || data.companyType,
        size: data.size,
        companyType: data.companyType,
        headquarters: data.headquarters,
        
        // Blockchain footprint
        blockchainTypes: data.blockchainTypes || ["public"],
        primaryChains: data.blockchains || data.primaryChains,
        transactionVolume: data.transactionVolumeMonthly || data.transactionVolume,
        walletTypes: data.walletTypes,
        smartContractsDeployed: data.smartContractsDeployed,
        nftActivities: data.nftActivities,
        
        // Regulatory exposure
        jurisdictions: data.jurisdictions,
        regulations: data.regulations,
        certifications: data.existingCertifications || data.certifications,
        
        // Data processing
        dataCategories: data.dataCategories,
        processingPurposes: data.processingPurposes || ["transaction_processing"],
        dataSubjectTypes: data.dataSubjectTypes || ["customers"],
        piiVolume: data.piiVolume,
        crossBorderTransfers: data.crossBorderTransfers,
        thirdPartyDataSharing: data.thirdPartyDataSharing,
        
        // Risk & maturity
        riskTolerance: data.riskAppetite || data.riskTolerance,
        currentMaturityLevel: data.currentMaturityLevel,
        targetMaturityLevel: data.targetMaturityLevel,
        priorityAreas: data.priorityAreas,
        
        createdBy: userId,
      };
      
      const profile = await storage.createOrgProfile(profileData);
      
      // Create billing account for the org (idempotent)
      try {
        await createBillingAccountForOrg(profile.id, profile.subscriptionTier, profile.name);
      } catch (billingError) {
        logger.error("[Onboarding] Billing account creation failed but org creation succeeded:", billingError);
      }
      
      // Link the creating user to this org profile and make them admin
      // BUT skip this if the user is a platform admin (halogate_admin or halogate_support)
      // Platform admins create orgs for customers, not for themselves
      if (userId) {
        const creatingUser = await storage.getUser(userId);
        const isPlatformAdmin = creatingUser?.role === 'halogate_admin' || creatingUser?.role === 'halogate_support';
        
        if (isPlatformAdmin) {
          logger.info(`[Onboarding] Skipping user assignment - creator is platform admin (${creatingUser?.role})`);
        } else {
          logger.info(`[Onboarding] Setting role to admin for user: ${userId}, orgProfile: ${profile.id}`);
          const updatedUser = await storage.updateUser(userId, { orgProfileId: profile.id, role: "admin" });
          if (updatedUser) {
            logger.info(`[Onboarding] User ${userId} linked to org ${profile.id} as admin`);
          }
        }
      }
      
      // Seed enterprise data based on profile configuration
      try {
        await seedDataForOrg(profile);
        logger.info(`[Onboarding] Enterprise data seeded for org: ${profile.id}`);
      } catch (seedError) {
        logger.error("[Onboarding] Data seeding failed but org creation succeeded:", seedError);
      }

      res.status(201).json(profile);
    } catch (error) {
      logger.error("Error creating org profile:", error);
      res.status(500).json({ error: "Failed to create org profile" });
    }
  });

  app.patch("/api/lifecycle/org-profiles/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const profile = await storage.updateOrgProfile(req.params.id, req.body);
      if (!profile) {
        return res.status(404).json({ error: "Org profile not found" });
      }
      res.json(profile);
    } catch (error) {
      logger.error("Error updating org profile:", error);
      res.status(500).json({ error: "Failed to update org profile" });
    }
  });

  app.post("/api/lifecycle/org-profiles/:id/complete-onboarding", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const profile = await storage.getOrgProfile(req.params.id);
      if (!profile) {
        return res.status(404).json({ error: "Org profile not found" });
      }

      // Update profile to mark onboarding as complete
      const updatedProfile = await storage.updateOrgProfile(req.params.id, {
        onboardingCompleted: true,
        currentStage: "monitoring",
      });

      // Note: Data seeding is now handled in profile creation (POST /api/lifecycle/org-profiles)

      res.json({ 
        message: "Onboarding completed successfully", 
        profile: updatedProfile 
      });
    } catch (error) {
      logger.error("Error completing onboarding:", error);
      res.status(500).json({ error: "Failed to complete onboarding" });
    }
  });

  // Program Generator - Generate privacy program from onboarding data
  app.post("/api/lifecycle/org-profiles/:id/generate-program", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const profile = await storage.getOrgProfile(req.params.id);
      if (!profile) {
        return res.status(404).json({ error: "Org profile not found" });
      }

      // Check if program was already generated
      if (profile.programGenerated) {
        return res.status(400).json({ 
          error: "Program already generated", 
          manifest: profile.generationManifest 
        });
      }

      // Generate the privacy program
      const result = await generatePrivacyProgram(profile);

      // Update profile with generation results
      await storage.updateOrgProfile(req.params.id, {
        programGenerated: true,
        programGeneratedAt: new Date(),
        generationManifest: result,
        currentStage: "assessment",
        assessmentProgress: 10,
      });

      res.json({ 
        message: "Privacy program generated successfully", 
        result 
      });
    } catch (error) {
      logger.error("Error generating privacy program:", error);
      res.status(500).json({ error: "Failed to generate privacy program" });
    }
  });

  // Get generation manifest for a profile
  app.get("/api/lifecycle/org-profiles/:id/program-blueprint", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const profile = await storage.getOrgProfile(req.params.id);
      if (!profile) {
        return res.status(404).json({ error: "Org profile not found" });
      }

      // Gather all generated artifacts
      const policies = await storage.getPolicies();
      const inventory = await storage.getDataInventory();
      const pias = await storage.getPrivacyImpactAssessments();
      const controls = await storage.getPrivacyControls();
      const training = await storage.getTrainingModules();
      const playbooks = await storage.getPlaybookScenarios();
      const tasks = await storage.getLifecycleTasks(req.params.id);

      // Analyze collisions for the profile's regulations
      let collisionAnalysis = null;
      if (profile.regulations && profile.regulations.length >= 2) {
        const { collisionResolver } = await import("../collisionResolver");
        const collisions = collisionResolver.analyzeRegulationSet(profile.regulations) || [];
        const recommendedControls = collisionResolver.getRecommendedControls(profile.regulations) || [];
        collisionAnalysis = {
          collisions,
          recommendedControls,
          hasCollisions: collisions.length > 0,
          criticalCount: collisions.filter((c: any) => c?.riskLevel === "CRITICAL").length,
          highCount: collisions.filter((c: any) => c?.riskLevel === "HIGH").length,
        };
      }

      res.json({
        profile,
        manifest: profile.generationManifest,
        artifacts: {
          policies: policies.length,
          dataInventory: inventory.length,
          pias: pias.length,
          privacyControls: controls.length,
          trainingModules: training.length,
          playbooks: playbooks.length,
          tasks: tasks.length,
        },
        details: {
          policies: policies.slice(0, 10),
          dataInventory: inventory.slice(0, 10),
          pias: pias.slice(0, 5),
          playbooks: playbooks.slice(0, 5),
        },
        collisionAnalysis,
      });
    } catch (error) {
      logger.error("Error fetching program blueprint:", error);
      res.status(500).json({ error: "Failed to fetch program blueprint" });
    }
  });

  // One-Click Privacy Program Provisioning - create complete program from minimal inputs
  app.post("/api/lifecycle/one-click-provision", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { provisionOneClick } = await import("../oneClickProvisioning");
      
      const input = {
        companyName: req.body.companyName,
        industry: req.body.industry || "general",
        companySize: req.body.companySize || "medium",
        companyType: req.body.companyType,
        regulations: req.body.regulations || ["GDPR"],
        dataCategories: req.body.dataCategories,
        priorityAreas: req.body.priorityAreas,
        riskTolerance: req.body.riskTolerance || "moderate",
      };
      
      const result = await provisionOneClick(input);
      res.json(result);
    } catch (error) {
      logger.error("Error in one-click provisioning:", error);
      res.status(500).json({ error: "Failed to provision privacy program" });
    }
  });

  // Get provisioning status for a profile
  app.get("/api/lifecycle/org-profiles/:id/provisioning-status", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const profile = await storage.getOrgProfile(req.params.id);
      if (!profile) {
        return res.status(404).json({ error: "Org profile not found" });
      }

      // Get counts of generated artifacts
      const policies = await storage.getPolicies();
      const inventory = await storage.getDataInventory();
      const pias = await storage.getPrivacyImpactAssessments();
      const controls = await storage.getPrivacyControls();
      const training = await storage.getTrainingModules();
      const tasks = await storage.getLifecycleTasks(req.params.id);

      const totalItems = policies.length + inventory.length + pias.length + 
                        controls.length + training.length + tasks.length;

      res.json({
        orgProfileId: profile.id,
        programGenerated: profile.programGenerated || false,
        programGeneratedAt: profile.programGeneratedAt,
        currentStage: profile.currentStage || "intake",
        artifacts: {
          policies: policies.length,
          dataInventory: inventory.length,
          pias: pias.length,
          privacyControls: controls.length,
          trainingModules: training.length,
          tasks: tasks.length,
          total: totalItems,
        },
        manifest: profile.generationManifest,
      });
    } catch (error) {
      logger.error("Error fetching provisioning status:", error);
      res.status(500).json({ error: "Failed to fetch provisioning status" });
    }
  });

  // ============================================
  // LIFECYCLE TASKS
  // ============================================

  app.get("/api/lifecycle/tasks", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgProfileId = req.query.orgProfileId as string | undefined;
      const sourceModule = req.query.sourceModule as string | undefined;
      const priorityParam = req.query.priority as string | undefined;
      const statusParam = req.query.status as string | undefined;
      const dueFrom = req.query.dueFrom as string | undefined;
      const dueTo = req.query.dueTo as string | undefined;
      const orderBy = (req.query.orderBy as string) || "dueDate";
      const overdueOnly = req.query.overdueOnly === "true";

      // Build filter conditions
      const conditions: ReturnType<typeof eq>[] = [];
      if (orgProfileId) conditions.push(eq(lifecycleTasks.orgProfileId, orgProfileId));
      if (sourceModule) conditions.push(eq(lifecycleTasks.sourceModule, sourceModule));
      if (priorityParam) {
        const priorities = priorityParam.split(",").map(p => p.trim()).filter(Boolean);
        if (priorities.length === 1) {
          conditions.push(eq(lifecycleTasks.priority, priorities[0]));
        } else if (priorities.length > 1) {
          conditions.push(inArray(lifecycleTasks.priority, priorities) as any);
        }
      }
      if (statusParam) {
        const statuses = statusParam.split(",").map(s => s.trim()).filter(Boolean);
        if (statuses.length === 1) {
          conditions.push(eq(lifecycleTasks.status, statuses[0] as any));
        } else if (statuses.length > 1) {
          conditions.push(inArray(lifecycleTasks.status, statuses as any[]) as any);
        }
      }
      if (dueFrom) conditions.push(gte(lifecycleTasks.dueDate, new Date(dueFrom)) as any);
      if (dueTo) conditions.push(lte(lifecycleTasks.dueDate, new Date(dueTo)) as any);
      if (overdueOnly) {
        conditions.push(lte(lifecycleTasks.dueDate, new Date()) as any);
        conditions.push(ne(lifecycleTasks.status, "completed") as any);
      }

      const orderExpr =
        orderBy === "priority"
          ? sql`CASE ${lifecycleTasks.priority} WHEN 'critical' THEN 1 WHEN 'high' THEN 2 WHEN 'medium' THEN 3 ELSE 4 END`
          : asc(lifecycleTasks.dueDate);

      const rows = await db
        .select()
        .from(lifecycleTasks)
        .where(conditions.length > 0 ? and(...(conditions as any[])) : undefined)
        .orderBy(orderExpr as any);

      // Attach computed fields
      const now = new Date();
      const tasks = rows.map(task => ({
        ...task,
        isOverdue:
          task.dueDate != null &&
          new Date(task.dueDate) < now &&
          task.status !== "completed",
        daysUntilDue:
          task.dueDate != null
            ? Math.ceil(
                (new Date(task.dueDate).getTime() - now.getTime()) /
                  (1000 * 60 * 60 * 24)
              )
            : null,
      }));

      res.json(tasks);
    } catch (error) {
      logger.error("Error fetching lifecycle tasks:", error);
      res.status(500).json({ error: "Failed to fetch lifecycle tasks" });
    }
  });

  app.get("/api/lifecycle/tasks/stage/:stage", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const rows = await storage.getLifecycleTasksByStage(req.params.stage);
      const now = new Date();
      const tasks = rows.map(task => ({
        ...task,
        isOverdue:
          task.dueDate != null &&
          new Date(task.dueDate) < now &&
          task.status !== "completed",
        daysUntilDue:
          task.dueDate != null
            ? Math.ceil((new Date(task.dueDate).getTime() - now.getTime()) / 86400000)
            : null,
      }));
      res.json(tasks);
    } catch (error) {
      logger.error("Error fetching lifecycle tasks by stage:", error);
      res.status(500).json({ error: "Failed to fetch lifecycle tasks" });
    }
  });

  // CSV export — must be declared before /:id to avoid being swallowed
  app.get("/api/lifecycle/tasks/export", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgProfileId = req.query.orgProfileId as string | undefined;
      const statusParam = req.query.status as string | undefined;
      const priorityParam = req.query.priority as string | undefined;

      const conditions: ReturnType<typeof eq>[] = [];
      if (orgProfileId) conditions.push(eq(lifecycleTasks.orgProfileId, orgProfileId));
      if (statusParam) {
        const statuses = statusParam.split(",").map(s => s.trim()).filter(Boolean);
        if (statuses.length === 1) conditions.push(eq(lifecycleTasks.status, statuses[0] as any));
        else if (statuses.length > 1) conditions.push(inArray(lifecycleTasks.status, statuses as any[]) as any);
      }
      if (priorityParam) {
        const priorities = priorityParam.split(",").map(p => p.trim()).filter(Boolean);
        if (priorities.length === 1) conditions.push(eq(lifecycleTasks.priority, priorities[0]));
        else if (priorities.length > 1) conditions.push(inArray(lifecycleTasks.priority, priorities) as any);
      }

      const rows = await db
        .select()
        .from(lifecycleTasks)
        .where(conditions.length > 0 ? and(...(conditions as any[])) : undefined)
        .orderBy(asc(lifecycleTasks.dueDate));

      const now = new Date();
      const escape = (v: unknown) => {
        const s = v == null ? "" : String(v);
        return `"${s.replace(/"/g, '""')}"`;
      };

      const headers = ["ID", "Title", "Description", "Status", "Priority", "Stage", "Source Module", "Task Type", "Due Date", "Is Overdue", "Days Until Due", "Created At"];
      const csvRows = rows.map(t => {
        const isOverdue = t.dueDate != null && new Date(t.dueDate) < now && t.status !== "completed";
        const daysUntilDue = t.dueDate != null ? Math.ceil((new Date(t.dueDate).getTime() - now.getTime()) / 86400000) : "";
        return [
          escape(t.id),
          escape(t.title),
          escape(t.description),
          escape(t.status),
          escape(t.priority),
          escape(t.lifecycleStage),
          escape(t.sourceModule),
          escape(t.taskType),
          escape(t.dueDate ? new Date(t.dueDate).toISOString().split("T")[0] : ""),
          escape(isOverdue ? "Yes" : "No"),
          escape(daysUntilDue),
          escape(t.createdAt ? new Date(t.createdAt).toISOString().split("T")[0] : ""),
        ].join(",");
      });

      const csv = [headers.join(","), ...csvRows].join("\n");
      const filename = `lifecycle_tasks_${new Date().toISOString().split("T")[0]}.csv`;

      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      res.send(csv);
    } catch (error) {
      logger.error("Error exporting lifecycle tasks:", error);
      res.status(500).json({ error: "Failed to export lifecycle tasks" });
    }
  });

  app.get("/api/lifecycle/tasks/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const task = await storage.getLifecycleTask(req.params.id);
      if (!task) {
        return res.status(404).json({ error: "Lifecycle task not found" });
      }
      const now = new Date();
      res.json({
        ...task,
        isOverdue:
          task.dueDate != null &&
          new Date(task.dueDate) < now &&
          task.status !== "completed",
        daysUntilDue:
          task.dueDate != null
            ? Math.ceil((new Date(task.dueDate).getTime() - now.getTime()) / 86400000)
            : null,
      });
    } catch (error) {
      logger.error("Error fetching lifecycle task:", error);
      res.status(500).json({ error: "Failed to fetch lifecycle task" });
    }
  });

  app.post("/api/lifecycle/tasks", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const task = await storage.createLifecycleTask(req.body);
      res.status(201).json(task);
    } catch (error) {
      logger.error("Error creating lifecycle task:", error);
      res.status(500).json({ error: "Failed to create lifecycle task" });
    }
  });

  app.patch("/api/lifecycle/tasks/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const task = await storage.updateLifecycleTask(req.params.id, req.body);
      if (!task) {
        return res.status(404).json({ error: "Lifecycle task not found" });
      }
      res.json(task);
    } catch (error) {
      logger.error("Error updating lifecycle task:", error);
      res.status(500).json({ error: "Failed to update lifecycle task" });
    }
  });

  app.post("/api/lifecycle/tasks/:id/complete", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      const task = await storage.completeLifecycleTask(req.params.id, userId);
      if (!task) {
        return res.status(404).json({ error: "Lifecycle task not found" });
      }

      // Fire-and-forget: create evidence record for high/critical completed tasks
      if (task.priority === "critical" || task.priority === "high") {
        phase2AutomationService.createLifecycleCompletionEvidence(task, userId)
          .catch(err => logger.warn("[AutomationError] Lifecycle completion evidence failed:", err));
      }

      res.json({ message: "Task completed successfully", task });
    } catch (error) {
      logger.error("Error completing lifecycle task:", error);
      res.status(500).json({ error: "Failed to complete lifecycle task" });
    }
  });

  // ============================================
  // AUTOMATION RULES
  // ============================================

  app.get("/api/lifecycle/automation-rules", isAuthenticated, async (req: Request, res: Response) => {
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
  });

  app.get("/api/lifecycle/automation-rules/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const rule = await storage.getAutomationRule(req.params.id);
      if (!rule) {
        return res.status(404).json({ error: "Automation rule not found" });
      }
      res.json(rule);
    } catch (error) {
      logger.error("Error fetching automation rule:", error);
      res.status(500).json({ error: "Failed to fetch automation rule" });
    }
  });

  app.post("/api/lifecycle/automation-rules", isAuthenticated, requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const userId = (req.user as any)?.claims?.sub;
      const rule = await storage.createAutomationRule({ ...req.body, createdBy: userId });
      res.status(201).json(rule);
    } catch (error) {
      logger.error("Error creating automation rule:", error);
      res.status(500).json({ error: "Failed to create automation rule" });
    }
  });

  app.patch("/api/lifecycle/automation-rules/:id", isAuthenticated, requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const rule = await storage.updateAutomationRule(req.params.id, req.body);
      if (!rule) {
        return res.status(404).json({ error: "Automation rule not found" });
      }
      res.json(rule);
    } catch (error) {
      logger.error("Error updating automation rule:", error);
      res.status(500).json({ error: "Failed to update automation rule" });
    }
  });

  app.post("/api/lifecycle/automation-rules/seed", isAuthenticated, requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const rules = await storage.seedDefaultAutomationRules();
      res.json({ message: "Default automation rules seeded successfully", count: rules.length, rules });
    } catch (error) {
      logger.error("Error seeding automation rules:", error);
      res.status(500).json({ error: "Failed to seed automation rules" });
    }
  });

  // ============================================
  // LIFECYCLE CHECKPOINTS
  // ============================================

  app.get("/api/lifecycle/checkpoints/:orgProfileId", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const checkpoints = await storage.getLifecycleCheckpoints(req.params.orgProfileId);
      res.json(checkpoints);
    } catch (error) {
      logger.error("Error fetching lifecycle checkpoints:", error);
      res.status(500).json({ error: "Failed to fetch lifecycle checkpoints" });
    }
  });

  app.patch("/api/lifecycle/checkpoints/:id", isAuthenticated, async (req: Request, res: Response) => {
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
  });

  // ============================================
  // LIFECYCLE DASHBOARD
  // ============================================

  app.get("/api/lifecycle/dashboard/:orgProfileId", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const dashboard = await storage.getLifecycleDashboard(req.params.orgProfileId);
      res.json(dashboard);
    } catch (error) {
      logger.error("Error fetching lifecycle dashboard:", error);
      res.status(500).json({ error: "Failed to fetch lifecycle dashboard" });
    }
  });
}
