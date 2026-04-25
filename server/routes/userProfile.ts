import type { Express, Response } from "express";
import { isAuthenticated, type AuthenticatedRequest } from "./shared/middleware";
import { storage } from "../storage";
import { generatePrivacyProgram } from "../documents/programGenerator";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";
import { z } from "zod";

export function registerUserProfileRoutes(app: Express): void {
  // ==================== CURRENT USER ORG PROFILE ====================

  app.get(
    "/api/org-profile",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const userId = req.user?.claims?.sub;
        if (!userId) {
          return res.status(401).json({ error: "User not authenticated" });
        }
        const profile = await storage.getOrgProfileByUser(userId);
        if (!profile) {
          return res.status(404).json({ error: "No org profile found for user" });
        }
        res.json(profile);
      } catch (error) {
        logger.error("Error fetching user org profile:", error);
        res.status(500).json({ error: "Failed to fetch org profile" });
      }
    }),
  );

  app.post(
    "/api/org-profile/increment-export",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const userId = req.user?.claims?.sub;
        if (!userId) {
          return res.status(401).json({ error: "User not authenticated" });
        }
        const profile = await storage.getOrgProfileByUser(userId);
        if (!profile) {
          return res.status(404).json({ error: "No org profile found" });
        }

        const now = new Date();
        const lastReset = profile.lastUsageResetAt ? new Date(profile.lastUsageResetAt) : null;
        const needsReset =
          !lastReset ||
          lastReset.getMonth() !== now.getMonth() ||
          lastReset.getFullYear() !== now.getFullYear();

        const updates: any = {
          policyExportsThisMonth: needsReset ? 1 : (profile.policyExportsThisMonth || 0) + 1,
        };
        if (needsReset) {
          updates.lastUsageResetAt = now;
          updates.aiQuestionsThisMonth = 0;
        }

        await storage.updateOrgProfile(profile.id, updates);
        res.json({ success: true, exportsUsed: updates.policyExportsThisMonth });
      } catch (error) {
        logger.error("Error incrementing export count:", error);
        res.status(500).json({ error: "Failed to increment export count" });
      }
    }),
  );

  app.post(
    "/api/org-profile/increment-ai",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const userId = req.user?.claims?.sub;
        if (!userId) {
          return res.status(401).json({ error: "User not authenticated" });
        }
        const profile = await storage.getOrgProfileByUser(userId);
        if (!profile) {
          return res.status(404).json({ error: "No org profile found" });
        }

        const now = new Date();
        const lastReset = profile.lastUsageResetAt ? new Date(profile.lastUsageResetAt) : null;
        const needsReset =
          !lastReset ||
          lastReset.getMonth() !== now.getMonth() ||
          lastReset.getFullYear() !== now.getFullYear();

        const updates: any = {
          aiQuestionsThisMonth: needsReset ? 1 : (profile.aiQuestionsThisMonth || 0) + 1,
        };
        if (needsReset) {
          updates.lastUsageResetAt = now;
          updates.policyExportsThisMonth = 0;
        }

        await storage.updateOrgProfile(profile.id, updates);
        res.json({ success: true, questionsUsed: updates.aiQuestionsThisMonth });
      } catch (error) {
        logger.error("Error incrementing AI count:", error);
        res.status(500).json({ error: "Failed to increment AI count" });
      }
    }),
  );

  app.post(
    "/api/org-profile/nudge-shown",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const userId = req.user?.claims?.sub;
        if (!userId) {
          return res.status(401).json({ error: "User not authenticated" });
        }
        const profile = await storage.getOrgProfileByUser(userId);
        if (!profile) {
          return res.status(404).json({ error: "No org profile found" });
        }

        await storage.updateOrgProfile(profile.id, { lastNudgeShownAt: new Date() });
        res.json({ success: true });
      } catch (error) {
        logger.error("Error recording nudge:", error);
        res.status(500).json({ error: "Failed to record nudge" });
      }
    }),
  );

  app.post(
    "/api/user/complete-griot-onboarding",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const userId = req.user?.claims?.sub;
        if (!userId) {
          return res.status(401).json({ error: "User not authenticated" });
        }

        const user = await storage.updateUser(userId, { hasSeenGriotOnboarding: true });
        if (!user) {
          return res.status(404).json({ error: "User not found" });
        }

        // Update session user to reflect the change immediately
        if (req.user) {
          req.user.hasSeenGriotOnboarding = true;
        }

        res.json({ success: true, hasSeenGriotOnboarding: true });
      } catch (error) {
        logger.error("Error completing Griot onboarding:", error);
        res.status(500).json({ error: "Failed to complete Griot onboarding" });
      }
    }),
  );

  app.post(
    "/api/org-profile/dismiss-nudge-permanently",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const userId = req.user?.claims?.sub;
        if (!userId) {
          return res.status(401).json({ error: "User not authenticated" });
        }
        const dismissNudgeSchema = z.object({
          nudgeId: z.string().min(1, "nudgeId must be a non-empty string"),
        });
        const parseResult = dismissNudgeSchema.safeParse(req.body);
        if (!parseResult.success) {
          return res
            .status(400)
            .json({ error: parseResult.error.errors[0]?.message || "Invalid request body" });
        }
        const { nudgeId } = parseResult.data;
        const profile = await storage.getOrgProfileByUser(userId);
        if (!profile) {
          return res.status(404).json({ error: "No org profile found" });
        }

        const dismissed = profile.nudgesDismissedPermanently || [];
        if (!dismissed.includes(nudgeId)) {
          dismissed.push(nudgeId);
          await storage.updateOrgProfile(profile.id, { nudgesDismissedPermanently: dismissed });
        }
        res.json({ success: true });
      } catch (error) {
        logger.error("Error dismissing nudge:", error);
        res.status(500).json({ error: "Failed to dismiss nudge" });
      }
    }),
  );

  // ==================== DATA RESIDENCY ====================

  app.patch(
    "/api/org-profile/data-region",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const userId = req.user?.claims?.sub;
        const { dataRegion } = req.body;

        if (!userId) {
          return res.status(401).json({ error: "User not authenticated" });
        }

        const validRegions = ["us-east", "eu-west", "uk-south", "ap-southeast", "me-central"];
        if (!dataRegion || !validRegions.includes(dataRegion)) {
          return res
            .status(400)
            .json({ error: "Invalid data region. Valid options: " + validRegions.join(", ") });
        }

        const profile = await storage.getOrgProfileByUser(userId);
        if (!profile) {
          return res.status(404).json({ error: "No org profile found" });
        }

        const user = await storage.getUser(userId);
        if (!user || user.role !== "admin") {
          return res
            .status(403)
            .json({ error: "Only administrators can change data residency settings" });
        }

        const updated = await storage.updateOrgProfile(profile.id, { dataRegion });
        res.json({ success: true, dataRegion: updated?.dataRegion });
      } catch (error) {
        logger.error("Error updating data region:", error);
        res.status(500).json({ error: "Failed to update data region" });
      }
    }),
  );

  app.patch(
    "/api/org-profile/timezone",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const userId = req.user?.claims?.sub;
        const { timezone } = req.body;

        if (!userId) {
          return res.status(401).json({ error: "User not authenticated" });
        }

        const validTimezones = [
          "US/Eastern",
          "US/Central",
          "US/Pacific",
          "America/New_York",
          "America/Chicago",
          "America/Los_Angeles",
          "America/Toronto",
          "America/Sao_Paulo",
          "Europe/London",
          "Europe/Paris",
          "Europe/Berlin",
          "Europe/Amsterdam",
          "Europe/Zurich",
          "Asia/Singapore",
          "Asia/Hong_Kong",
          "Asia/Tokyo",
          "Asia/Sydney",
          "Asia/Dubai",
        ];

        if (!timezone || !validTimezones.includes(timezone)) {
          return res
            .status(400)
            .json({ error: "Invalid timezone. Please select from the available options." });
        }

        const profile = await storage.getOrgProfileByUser(userId);
        if (!profile) {
          return res.status(404).json({ error: "No org profile found" });
        }

        const user = await storage.getUser(userId);
        if (!user || user.role !== "admin") {
          return res
            .status(403)
            .json({ error: "Only administrators can change timezone settings" });
        }

        const updated = await storage.updateOrgProfile(profile.id, { timezone });
        res.json({ success: true, timezone: updated?.timezone });
      } catch (error) {
        logger.error("Error updating timezone:", error);
        res.status(500).json({ error: "Failed to update timezone" });
      }
    }),
  );

  // ==================== TOUR COMPLETION ====================

  app.post(
    "/api/user/tour-complete",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const userId = req.user?.claims?.sub;
        const { tourId } = req.body;
        if (!userId) {
          return res.status(401).json({ error: "User not authenticated" });
        }
        if (!tourId || typeof tourId !== "string") {
          return res.status(400).json({ error: "tourId is required" });
        }

        const profile = await storage.getOrgProfileByUser(userId);
        if (!profile) {
          return res.status(404).json({ error: "No org profile found" });
        }

        const completedTours: string[] = (profile as any).toursCompleted || [];
        if (!completedTours.includes(tourId)) {
          completedTours.push(tourId);
          await storage.updateOrgProfile(profile.id, { toursCompleted: completedTours } as any);
        }
        res.json({ success: true, tourId });
      } catch (error) {
        logger.error("Error completing tour:", error);
        res.status(500).json({ error: "Failed to complete tour" });
      }
    }),
  );

  // ==================== LEGAL COLLISION RESOLVER ====================

  app.post(
    "/api/collisions/analyze",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const { collisionResolver } = await import("../smart/collisionResolver");

        const collisionAnalyzeSchema = z.object({
          userRegion: z.string().min(1, "userRegion is required"),
          userCitizenship: z.string().optional(),
          dataLocations: z.array(z.string()).optional(),
          processingPurposes: z.array(z.string()).optional(),
        });
        const parseResult = collisionAnalyzeSchema.safeParse(req.body);
        if (!parseResult.success) {
          return res
            .status(400)
            .json({ error: parseResult.error.errors[0]?.message || "Invalid request body" });
        }
        const { userRegion, userCitizenship, dataLocations, processingPurposes } = parseResult.data;

        const result = collisionResolver.analyzeCollision({
          userRegion,
          userCitizenship,
          dataLocations: dataLocations || [],
          processingPurposes: processingPurposes || [],
        });

        res.json(result);
      } catch (error) {
        logger.error("Error analyzing collision:", error);
        res.status(500).json({ error: "Failed to analyze collision" });
      }
    }),
  );

  app.post(
    "/api/collisions/analyze-regulations",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const { collisionResolver } = await import("../smart/collisionResolver");
        const { regulations } = req.body;

        if (!Array.isArray(regulations)) {
          return res.status(400).json({ error: "regulations must be an array" });
        }

        if (regulations.length < 2) {
          return res.json({
            collisions: [],
            recommendedControls: [],
            hasCollisions: false,
            criticalCount: 0,
            highCount: 0,
          });
        }

        const collisions = collisionResolver.analyzeRegulationSet(regulations) || [];
        const controls = collisionResolver.getRecommendedControls(regulations) || [];

        res.json({
          collisions,
          recommendedControls: controls,
          hasCollisions: collisions.length > 0,
          criticalCount: collisions.filter((c) => c?.riskLevel === "CRITICAL").length,
          highCount: collisions.filter((c) => c?.riskLevel === "HIGH").length,
        });
      } catch (error) {
        logger.error("Error analyzing regulation collisions:", error);
        res.status(500).json({ error: "Failed to analyze regulation collisions" });
      }
    }),
  );

  app.get(
    "/api/collisions/conflicts",
    isAuthenticated,
    asyncHandler(async (_req: Request, res: Response) => {
      try {
        const { HARD_CONFLICTS, RULES_REGISTRY } = await import("../smart/collisionResolver");
        res.json({
          conflicts: HARD_CONFLICTS,
          rules: RULES_REGISTRY,
        });
      } catch (error) {
        logger.error("Error fetching conflicts:", error);
        res.status(500).json({ error: "Failed to fetch conflicts" });
      }
    }),
  );

  app.get(
    "/api/regulations",
    isAuthenticated,
    asyncHandler(async (_req: Request, res: Response) => {
      try {
        const { GLOBAL_REGULATIONS, getMostStringentCompliance } =
          await import("../documents/programGenerator");
        res.json({
          regulations: GLOBAL_REGULATIONS,
          regions: {
            Europe: ["GDPR", "EU AI Act", "DMA/DSA", "ePrivacy", "MiCA"],
            Americas: ["CCPA", "MODPA", "Law 25", "LGPD"],
            "Asia-Pacific": ["PIPL", "DPDPA", "APPI", "Privacy Act AU"],
            "Africa & Middle East": [
              "POPIA",
              "NDPA",
              "KE-DPA",
              "GH-DPA",
              "NG-SEC-VASP",
              "KE-VASP",
              "ZA-FSCA",
              "AU-AI-Strategy",
              "NG-AI-Commission",
              "PDPL",
            ],
            Frameworks: ["SOC2", "ISO 27001"],
          },
        });
      } catch (error) {
        logger.error("Error fetching regulations:", error);
        res.status(500).json({ error: "Failed to fetch regulations" });
      }
    }),
  );

  app.post(
    "/api/regulations/compliance-path",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const { regulations } = req.body;
        if (!Array.isArray(regulations)) {
          return res.status(400).json({ error: "regulations must be an array" });
        }
        const { getMostStringentCompliance } = await import("../documents/programGenerator");
        const compliancePath = getMostStringentCompliance(regulations);
        res.json(compliancePath);
      } catch (error) {
        logger.error("Error calculating compliance path:", error);
        res.status(500).json({ error: "Failed to calculate compliance path" });
      }
    }),
  );

  app.post(
    "/api/lifecycle/org-profiles/:id/generate-program",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const profile = await storage.getOrgProfile(req.params.id);
        if (!profile) {
          return res.status(404).json({ error: "Org profile not found" });
        }

        if (profile.programGenerated) {
          return res.status(400).json({
            error: "Program already generated",
            manifest: profile.generationManifest,
          });
        }

        const result = await generatePrivacyProgram(profile);

        await storage.updateOrgProfile(req.params.id, {
          programGenerated: true,
          programGeneratedAt: new Date(),
          generationManifest: result,
          currentStage: "assessment",
          assessmentProgress: 10,
        });

        res.json({
          message: "Privacy program generated successfully",
          result,
        });
      } catch (error) {
        logger.error("Error generating privacy program:", error);
        res.status(500).json({ error: "Failed to generate privacy program" });
      }
    }),
  );

  app.get(
    "/api/lifecycle/org-profiles/:id/program-blueprint",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const profile = await storage.getOrgProfile(req.params.id);
        if (!profile) {
          return res.status(404).json({ error: "Org profile not found" });
        }

        const policies = await storage.getPolicies();
        const inventory = await storage.getDataInventory();
        const pias = await storage.getPrivacyImpactAssessments();
        const controls = await storage.getPrivacyControls();
        const training = await storage.getTrainingModules();
        const playbooks = await storage.getPlaybookScenarios();
        const tasks = await storage.getLifecycleTasks(req.params.id);

        let collisionAnalysis = null;
        if (profile.regulations && profile.regulations.length >= 2) {
          const { collisionResolver } = await import("../smart/collisionResolver");
          const collisions = collisionResolver.analyzeRegulationSet(profile.regulations) || [];
          const controls = collisionResolver.getRecommendedControls(profile.regulations) || [];
          collisionAnalysis = {
            collisions,
            recommendedControls: controls,
            hasCollisions: collisions.length > 0,
            criticalCount: collisions.filter((c) => c?.riskLevel === "CRITICAL").length,
            highCount: collisions.filter((c) => c?.riskLevel === "HIGH").length,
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
    }),
  );

  app.post(
    "/api/lifecycle/one-click-provision",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const { provisionOneClick } = await import("../operations/oneClickProvisioning");

        const provisionSchema = z.object({
          companyName: z.string().min(1, "companyName is required"),
          industry: z.string().optional(),
          companySize: z.string().optional(),
          companyType: z.string().optional(),
          regulations: z.array(z.string()).optional(),
          dataCategories: z.array(z.string()).optional(),
          priorityAreas: z.array(z.string()).optional(),
          riskTolerance: z.string().optional(),
        });
        const parseResult = provisionSchema.safeParse(req.body);
        if (!parseResult.success) {
          return res
            .status(400)
            .json({ error: parseResult.error.errors[0]?.message || "Invalid request body" });
        }

        const input = {
          companyName: parseResult.data.companyName,
          industry: parseResult.data.industry || "general",
          companySize: parseResult.data.companySize || "medium",
          companyType: parseResult.data.companyType,
          regulations: parseResult.data.regulations || ["GDPR"],
          dataCategories: parseResult.data.dataCategories,
          priorityAreas: parseResult.data.priorityAreas,
          riskTolerance: parseResult.data.riskTolerance || "moderate",
          userId: (req as any).user?.id,
        };

        const result = await provisionOneClick(input);
        res.json(result);
      } catch (error) {
        logger.error("Error in one-click provisioning:", error);
        res.status(500).json({ error: "Failed to provision privacy program" });
      }
    }),
  );

  app.get(
    "/api/lifecycle/org-profiles/:id/provisioning-status",
    isAuthenticated,
    asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
      try {
        const { getProvisioningStatus } = await import("../operations/oneClickProvisioning");
        const status = await getProvisioningStatus(req.params.id);
        res.json(status);
      } catch (error) {
        logger.error("Error fetching provisioning status:", error);
        res.status(500).json({ error: "Failed to fetch provisioning status" });
      }
    }),
  );
}
