/**
 * Customer Guidance System Routes
 * 
 * Handles customer guidance and onboarding features:
 * - Onboarding checklists and progress tracking
 * - Guided tours and tour progress
 * - Quick start templates
 * - Help panels and contextual help
 * - Knowledge base articles
 * - Glossary terms
 * - User milestones
 * - Smart recommendations
 * - Compliance health snapshots
 */

import type { Express, Request, Response } from "express";
import { storage } from "../storage";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { logger } from "../logger";

export function registerGuidanceRoutes(app: Express): void {
  logger.info("[Routes] Registering guidance routes");

  // GET /api/guidance/checklists - List all onboarding checklists
  app.get("/api/guidance/checklists", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const checklists = await storage.getOnboardingChecklists();
      res.json(checklists);
    } catch (error) {
      logger.error("Error fetching onboarding checklists:", error);
      res.status(500).json({ error: "Failed to fetch checklists" });
    }
  });

  // GET /api/guidance/progress - Get user's onboarding progress
  app.get("/api/guidance/progress", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const userId = user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ error: "User not authenticated" });
      }
      const dbUser = await storage.getUser(userId);
      const progress = await storage.getOnboardingProgress(userId, dbUser?.orgProfileId || undefined);
      res.json(progress);
    } catch (error) {
      logger.error("Error fetching onboarding progress:", error);
      res.status(500).json({ error: "Failed to fetch progress" });
    }
  });

  // POST /api/guidance/progress - Create/update onboarding progress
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

  // PATCH /api/guidance/progress/:id - Update onboarding progress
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

  // GET /api/guidance/tours - List guided tours
  app.get("/api/guidance/tours", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const tours = await storage.getGuidedTours();
      res.json(tours);
    } catch (error) {
      logger.error("Error fetching guided tours:", error);
      res.status(500).json({ error: "Failed to fetch tours" });
    }
  });

  // GET /api/guidance/tour-progress - Get user's tour progress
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

  // POST /api/guidance/tour-progress - Create tour progress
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

  // PATCH /api/guidance/tour-progress/:id - Update tour progress
  app.patch("/api/guidance/tour-progress/:id", isAuthenticated, async (req: Request, res: Response) => {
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
  });

  // GET /api/guidance/templates - List quick start templates
  app.get("/api/guidance/templates", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const templates = await storage.getQuickStartTemplates();
      res.json(templates);
    } catch (error) {
      logger.error("Error fetching quick start templates:", error);
      res.status(500).json({ error: "Failed to fetch templates" });
    }
  });

  // GET /api/guidance/templates/:industry - Get templates for specific industry
  app.get("/api/guidance/templates/:industry", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const templates = await storage.getQuickStartTemplatesByIndustry(req.params.industry);
      res.json(templates);
    } catch (error) {
      logger.error("Error fetching industry templates:", error);
      res.status(500).json({ error: "Failed to fetch templates" });
    }
  });

  // GET /api/guidance/help - List all help panels
  app.get("/api/guidance/help", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const panels = await storage.getAllHelpPanels();
      res.json(panels);
    } catch (error) {
      logger.error("Error fetching help panels:", error);
      res.status(500).json({ error: "Failed to fetch help panels" });
    }
  });

  // GET /api/guidance/help/:pageKey - Get contextual help for page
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

  // GET /api/guidance/knowledge-base - List knowledge base articles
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

  // GET /api/guidance/knowledge-base/:slug - Get article by slug
  app.get("/api/guidance/knowledge-base/:slug", isAuthenticated, async (req: Request, res: Response) => {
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
  });

  // GET /api/guidance/glossary - List glossary terms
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

  // GET /api/guidance/milestones - Get user milestones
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

  // POST /api/guidance/milestones - Create milestone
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

  // PATCH /api/guidance/milestones/:id - Update milestone
  app.patch("/api/guidance/milestones/:id", isAuthenticated, async (req: Request, res: Response) => {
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
  });

  // GET /api/guidance/recommendations - Get smart recommendations
  app.get("/api/guidance/recommendations", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      if (!dbUser?.orgProfileId) {
        return res.json([]);
      }
      const recommendations = await storage.getSmartRecommendations(dbUser.orgProfileId);
      res.json(recommendations);
    } catch (error) {
      logger.error("Error fetching recommendations:", error);
      res.status(500).json({ error: "Failed to fetch recommendations" });
    }
  });

  // PATCH /api/guidance/recommendations/:id - Update recommendation
  app.patch("/api/guidance/recommendations/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const recommendation = await storage.updateSmartRecommendation(req.params.id, req.body);
      if (!recommendation) {
        return res.status(404).json({ error: "Recommendation not found" });
      }
      res.json(recommendation);
    } catch (error) {
      logger.error("Error updating recommendation:", error);
      res.status(500).json({ error: "Failed to update recommendation" });
    }
  });

  // GET /api/guidance/health - Get latest compliance health snapshot
  app.get("/api/guidance/health", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const dbUser = await storage.getUser(user?.claims?.sub);
      if (!dbUser?.orgProfileId) {
        return res.json(null);
      }
      const snapshot = await storage.getLatestComplianceHealthSnapshot(dbUser.orgProfileId);
      res.json(snapshot);
    } catch (error) {
      logger.error("Error fetching health snapshot:", error);
      res.status(500).json({ error: "Failed to fetch health snapshot" });
    }
  });

  // GET /api/guidance/health/history - Get compliance health snapshots history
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

  // POST /api/guidance/health - Create health snapshot
  app.post("/api/guidance/health", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), async (req: Request, res: Response) => {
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
  });

  logger.info("[Routes] Guidance routes registered successfully");
}
