import type { Express, Request, Response } from "express";
import { storage } from "../storage";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { logger } from "../logger";
import { asyncHandler } from "../asyncHandler";

export function registerCustomerGuidanceRoutes(app: Express): void {
  app.get("/api/guidance/checklists", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const checklists = await storage.getOnboardingChecklists();
      res.json(checklists);
    } catch (error) {
      logger.error("Error fetching onboarding checklists:", error);
      res.status(500).json({ error: "Failed to fetch checklists" });
    }
  });

  app.get("/api/guidance/progress", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      const dbUser = await storage.getUser(userId);
      const progress = await storage.getOnboardingProgress(
        userId,
        dbUser?.orgProfileId || undefined,
      );
      res.json(progress);
    } catch (error) {
      logger.error("Error fetching onboarding progress:", error);
      res.status(500).json({ error: "Failed to fetch progress" });
    }
  });

  app.post("/api/guidance/progress", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      const dbUser = await storage.getUser(userId);
      const progress = await storage.createOnboardingProgress({
        ...req.body,
        userId,
        orgProfileId: dbUser?.orgProfileId,
      });
      res.status(201).json(progress);
    } catch (error) {
      logger.error("Error creating onboarding progress:", error);
      res.status(500).json({ error: "Failed to create progress" });
    }
  });

  app.patch("/api/guidance/progress/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const progress = await storage.updateOnboardingProgress(req.params.id, req.body);
      if (!progress) {
        return res.status(404).json({ error: "Progress not found" });
      }
      res.json(progress);
    } catch (error) {
      logger.error("Error updating onboarding progress:", error);
      res.status(500).json({ error: "Failed to update progress" });
    }
  });

  app.get("/api/guidance/tours", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const tours = await storage.getGuidedTours();
      res.json(tours);
    } catch (error) {
      logger.error("Error fetching guided tours:", error);
      res.status(500).json({ error: "Failed to fetch tours" });
    }
  });

  app.get("/api/guidance/tour-progress", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      const progress = await storage.getGuidedTourProgress(userId);
      res.json(progress);
    } catch (error) {
      logger.error("Error fetching tour progress:", error);
      res.status(500).json({ error: "Failed to fetch tour progress" });
    }
  });

  app.post("/api/guidance/tour-progress", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      const progress = await storage.createGuidedTourProgress({
        ...req.body,
        userId,
      });
      res.status(201).json(progress);
    } catch (error) {
      logger.error("Error creating tour progress:", error);
      res.status(500).json({ error: "Failed to create tour progress" });
    }
  });

  app.patch(
    "/api/guidance/tour-progress/:id",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const progress = await storage.updateGuidedTourProgress(req.params.id, req.body);
        if (!progress) {
          return res.status(404).json({ error: "Tour progress not found" });
        }
        res.json(progress);
      } catch (error) {
        logger.error("Error updating tour progress:", error);
        res.status(500).json({ error: "Failed to update tour progress" });
      }
    },
  );

  app.get("/api/guidance/templates", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const templates = await storage.getQuickStartTemplates();
      res.json(templates);
    } catch (error) {
      logger.error("Error fetching quick start templates:", error);
      res.status(500).json({ error: "Failed to fetch templates" });
    }
  });

  app.get(
    "/api/guidance/templates/:industry",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const templates = await storage.getQuickStartTemplatesByIndustry(req.params.industry);
        res.json(templates);
      } catch (error) {
        logger.error("Error fetching industry templates:", error);
        res.status(500).json({ error: "Failed to fetch templates" });
      }
    },
  );

  app.get("/api/guidance/help", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const panels = await storage.getAllHelpPanels();
      res.json(panels);
    } catch (error) {
      logger.error("Error fetching help panels:", error);
      res.status(500).json({ error: "Failed to fetch help panels" });
    }
  });

  app.get("/api/guidance/help/:pageKey", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const helpPanel = await storage.getHelpPanel(req.params.pageKey);
      if (!helpPanel) {
        return res.status(404).json({ error: "Help panel not found" });
      }
      res.json(helpPanel);
    } catch (error) {
      logger.error("Error fetching help panel:", error);
      res.status(500).json({ error: "Failed to fetch help panel" });
    }
  });

  app.get("/api/guidance/knowledge-base", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { category, search } = req.query;
      let articles;
      if (search) {
        articles = await storage.searchKnowledgeBase(search as string);
      } else {
        articles = await storage.getKnowledgeBaseArticles(category as string | undefined);
      }
      res.json(articles);
    } catch (error) {
      logger.error("Error fetching knowledge base articles:", error);
      res.status(500).json({ error: "Failed to fetch articles" });
    }
  });

  app.get(
    "/api/guidance/knowledge-base/:slug",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const article = await storage.getKnowledgeBaseArticleBySlug(req.params.slug);
        if (!article) {
          return res.status(404).json({ error: "Article not found" });
        }
        res.json(article);
      } catch (error) {
        logger.error("Error fetching knowledge base article:", error);
        res.status(500).json({ error: "Failed to fetch article" });
      }
    },
  );

  app.get("/api/guidance/glossary", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { category, search } = req.query;
      let terms;
      if (search) {
        terms = await storage.searchGlossaryTerms(search as string);
      } else {
        terms = await storage.getGlossaryTerms(category as string | undefined);
      }
      res.json(terms);
    } catch (error) {
      logger.error("Error fetching glossary terms:", error);
      res.status(500).json({ error: "Failed to fetch terms" });
    }
  });

  app.get("/api/guidance/milestones", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      const dbUser = await storage.getUser(userId);
      const milestones = await storage.getUserMilestones(userId, dbUser?.orgProfileId || undefined);
      res.json(milestones);
    } catch (error) {
      logger.error("Error fetching user milestones:", error);
      res.status(500).json({ error: "Failed to fetch milestones" });
    }
  });

  app.post("/api/guidance/milestones", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      const dbUser = await storage.getUser(userId);
      const milestone = await storage.createUserMilestone({
        ...req.body,
        userId,
        orgProfileId: dbUser?.orgProfileId,
      });
      res.status(201).json(milestone);
    } catch (error) {
      logger.error("Error creating milestone:", error);
      res.status(500).json({ error: "Failed to create milestone" });
    }
  });

  app.patch(
    "/api/guidance/milestones/:id",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const milestone = await storage.updateUserMilestone(req.params.id, req.body);
        if (!milestone) {
          return res.status(404).json({ error: "Milestone not found" });
        }
        res.json(milestone);
      } catch (error) {
        logger.error("Error updating milestone:", error);
        res.status(500).json({ error: "Failed to update milestone" });
      }
    },
  );

  app.get("/api/guidance/recommendations", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgProfileId = user?.orgProfileId;
      if (!orgProfileId) {
        return res.json([]);
      }
      const recommendations = await storage.getSmartRecommendations(orgProfileId);
      res.json(recommendations);
    } catch (error) {
      logger.error("Error fetching recommendations:", error);
      res.status(500).json({ error: "Failed to fetch recommendations" });
    }
  });

  app.patch(
    "/api/guidance/recommendations/:id",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const orgProfileId = user?.orgProfileId;
        if (!orgProfileId) {
          return res.status(403).json({ error: "Organization context required" });
        }
        // Strip client-controlled tenant fields; never trust body for tenant scope
        const { orgProfileId: _ignore1, id: _ignore2, ...safeBody } = req.body || {};
        const recommendation = await storage.updateSmartRecommendation(
          req.params.id,
          orgProfileId,
          safeBody,
        );
        if (!recommendation) {
          return res.status(404).json({ error: "Recommendation not found" });
        }
        res.json(recommendation);
      } catch (error) {
        logger.error("Error updating recommendation:", error);
        res.status(500).json({ error: "Failed to update recommendation" });
      }
    },
  );

  app.get("/api/guidance/health", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      if (!dbUser?.orgProfileId) {
        return res.json(null);
      }
      const snapshot = await storage.getLatestComplianceHealthSnapshot(dbUser.orgProfileId);
      res.json(snapshot || null);
    } catch (error) {
      logger.error("Error fetching health snapshot:", error);
      res.status(500).json({ error: "Failed to fetch health snapshot" });
    }
  });

  app.get("/api/guidance/health/history", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      if (!dbUser?.orgProfileId) {
        return res.json([]);
      }
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 30;
      const snapshots = await storage.getComplianceHealthSnapshots(dbUser.orgProfileId, limit);
      res.json(snapshots);
    } catch (error) {
      logger.error("Error fetching health snapshots:", error);
      res.status(500).json({ error: "Failed to fetch health snapshots" });
    }
  });

  app.post(
    "/api/guidance/health",
    isAuthenticated,
    requireRole(
      "admin",
      "halogate_admin",
      "compliance_officer",
      "dpo",
      "privacy_manager",
      "privacy_analyst",
      "owner",
    ),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const user = req.user as any;
        const dbUser = await storage.getUser(user?.claims?.sub);
        if (!dbUser?.orgProfileId) {
          return res.status(400).json({ error: "No organization profile found" });
        }
        const snapshot = await storage.createComplianceHealthSnapshot({
          ...req.body,
          orgProfileId: dbUser.orgProfileId,
        });
        res.status(201).json(snapshot);
      } catch (error) {
        logger.error("Error creating health snapshot:", error);
        res.status(500).json({ error: "Failed to create health snapshot" });
      }
    }),
  );
}
