/**
 * AI Governance Routes
 * 
 * Handles AI system governance and compliance:
 * - AI system inventory and management
 * - AI assessments and bias testing
 * - Training dataset tracking
 * - EU AI Act risk assessments
 * - AI governance policies
 */

import type { Express, Request, Response } from "express";
import { storage } from "../storage";
import { isAuthenticated, requireRole, validateBody } from "./shared/middleware";
import {
  insertAiSystemSchema,
  insertAiAssessmentSchema,
  insertBiasTestSchema,
  insertTrainingDatasetSchema,
  insertAiRiskAssessmentSchema,
  insertAiGovernancePolicySchema,
} from "@shared/schema";
import { logger } from "../logger";

export function registerAiGovernanceRoutes(app: Express): void {
  logger.info("[Routes] Registering AI governance routes");

  // =====================================================
  // AI Systems Routes
  // =====================================================

  // GET /api/ai-governance/systems - List AI systems
  app.get("/api/ai-governance/systems", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgProfileId = req.query.orgProfileId as string;
      if (!orgProfileId) {
        return res.status(400).json({ error: "orgProfileId is required" });
      }
      const systems = await storage.getAiSystems(orgProfileId);
      res.json(systems);
    } catch (error) {
      logger.error("Error fetching AI systems:", error);
      res.status(500).json({ error: "Failed to fetch AI systems" });
    }
  });

  // GET /api/ai-governance/systems/:id - Get AI system
  app.get("/api/ai-governance/systems/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const system = await storage.getAiSystem(id);
      if (!system) {
        return res.status(404).json({ error: "AI system not found" });
      }
      res.json(system);
    } catch (error) {
      logger.error("Error fetching AI system:", error);
      res.status(500).json({ error: "Failed to fetch AI system" });
    }
  });

  // POST /api/ai-governance/systems - Create AI system
  app.post("/api/ai-governance/systems", isAuthenticated, requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"), validateBody(insertAiSystemSchema), async (req: Request, res: Response) => {
    try {
      const system = await storage.createAiSystem(req.body);
      res.status(201).json(system);
    } catch (error) {
      logger.error("Error creating AI system:", error);
      res.status(500).json({ error: "Failed to create AI system" });
    }
  });

  // PATCH /api/ai-governance/systems/:id - Update AI system
  app.patch("/api/ai-governance/systems/:id", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const updated = await storage.updateAiSystem(id, req.body);
      if (!updated) {
        return res.status(404).json({ error: "AI system not found" });
      }
      res.json(updated);
    } catch (error) {
      logger.error("Error updating AI system:", error);
      res.status(500).json({ error: "Failed to update AI system" });
    }
  });

  // DELETE /api/ai-governance/systems/:id - Delete AI system
  app.delete("/api/ai-governance/systems/:id", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      await storage.deleteAiSystem(id);
      res.json({ success: true });
    } catch (error) {
      logger.error("Error deleting AI system:", error);
      res.status(500).json({ error: "Failed to delete AI system" });
    }
  });

  // =====================================================
  // AI Assessments Routes
  // =====================================================

  // GET /api/ai-governance/systems/:id/assessments - Get assessments
  app.get("/api/ai-governance/systems/:id/assessments", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const assessments = await storage.getAiAssessments(id);
      res.json(assessments);
    } catch (error) {
      logger.error("Error fetching AI assessments:", error);
      res.status(500).json({ error: "Failed to fetch AI assessments" });
    }
  });

  // POST /api/ai-governance/systems/:id/assessments - Create assessment
  app.post("/api/ai-governance/systems/:id/assessments", isAuthenticated, requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"), validateBody(insertAiAssessmentSchema), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const assessment = await storage.createAiAssessment({ ...req.body, aiSystemId: id });
      res.status(201).json(assessment);
    } catch (error) {
      logger.error("Error creating AI assessment:", error);
      res.status(500).json({ error: "Failed to create AI assessment" });
    }
  });

  // =====================================================
  // Bias Testing Routes
  // =====================================================

  // GET /api/ai-governance/systems/:id/bias-tests - Get bias tests
  app.get("/api/ai-governance/systems/:id/bias-tests", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const tests = await storage.getBiasTests(id);
      res.json(tests);
    } catch (error) {
      logger.error("Error fetching bias tests:", error);
      res.status(500).json({ error: "Failed to fetch bias tests" });
    }
  });

  // POST /api/ai-governance/systems/:id/bias-tests - Create bias test
  app.post("/api/ai-governance/systems/:id/bias-tests", isAuthenticated, requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"), validateBody(insertBiasTestSchema), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const user = req.user as any;
      const test = await storage.createBiasTest({ 
        ...req.body, 
        aiSystemId: id,
        testedBy: user?.claims?.sub,
        testedAt: new Date(),
      });
      res.status(201).json(test);
    } catch (error) {
      logger.error("Error creating bias test:", error);
      res.status(500).json({ error: "Failed to create bias test" });
    }
  });

  // =====================================================
  // Training Datasets Routes
  // =====================================================

  // GET /api/ai-governance/systems/:id/datasets - Get training datasets
  app.get("/api/ai-governance/systems/:id/datasets", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const datasets = await storage.getTrainingDatasets(id);
      res.json(datasets);
    } catch (error) {
      logger.error("Error fetching training datasets:", error);
      res.status(500).json({ error: "Failed to fetch training datasets" });
    }
  });

  // POST /api/ai-governance/systems/:id/datasets - Create dataset
  app.post("/api/ai-governance/systems/:id/datasets", isAuthenticated, requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"), validateBody(insertTrainingDatasetSchema), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const dataset = await storage.createTrainingDataset({ ...req.body, aiSystemId: id });
      res.status(201).json(dataset);
    } catch (error) {
      logger.error("Error creating training dataset:", error);
      res.status(500).json({ error: "Failed to create training dataset" });
    }
  });

  // =====================================================
  // EU AI Act Risk Assessments Routes
  // =====================================================

  // GET /api/ai-governance/systems/:id/risk-assessments - Get EU AI Act risk assessments
  app.get("/api/ai-governance/systems/:id/risk-assessments", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const assessments = await storage.getAiRiskAssessments(id);
      res.json(assessments);
    } catch (error) {
      logger.error("Error fetching risk assessments:", error);
      res.status(500).json({ error: "Failed to fetch risk assessments" });
    }
  });

  // POST /api/ai-governance/systems/:id/risk-assessments - Create risk assessment
  app.post("/api/ai-governance/systems/:id/risk-assessments", isAuthenticated, requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"), validateBody(insertAiRiskAssessmentSchema), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const user = req.user as any;
      const assessment = await storage.createAiRiskAssessment({
        ...req.body,
        aiSystemId: id,
        assessorId: user?.claims?.sub,
        assessmentDate: new Date(),
      });
      res.status(201).json(assessment);
    } catch (error) {
      logger.error("Error creating risk assessment:", error);
      res.status(500).json({ error: "Failed to create risk assessment" });
    }
  });

  // PATCH /api/ai-governance/risk-assessments/:id - Update risk assessment
  app.patch("/api/ai-governance/risk-assessments/:id", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const user = req.user as any;
      const updates = { ...req.body };
      if (updates.status === "approved") {
        updates.approvedBy = user?.claims?.sub;
        updates.approvedAt = new Date();
      }
      const assessment = await storage.updateAiRiskAssessment(id, updates);
      if (!assessment) {
        return res.status(404).json({ error: "Risk assessment not found" });
      }
      res.json(assessment);
    } catch (error) {
      logger.error("Error updating risk assessment:", error);
      res.status(500).json({ error: "Failed to update risk assessment" });
    }
  });

  // =====================================================
  // AI Governance Policies Routes
  // =====================================================

  // GET /api/ai-governance/policies - List AI governance policies
  app.get("/api/ai-governance/policies", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgProfileId = user?.claims?.metadata?.orgProfileId;
      if (!orgProfileId) {
        return res.status(400).json({ error: "Organization profile required" });
      }
      const policies = await storage.getAiGovernancePolicies(orgProfileId);
      res.json(policies);
    } catch (error) {
      logger.error("Error fetching AI governance policies:", error);
      res.status(500).json({ error: "Failed to fetch policies" });
    }
  });

  // POST /api/ai-governance/policies - Create AI governance policy
  app.post("/api/ai-governance/policies", isAuthenticated, requireRole("admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst"), validateBody(insertAiGovernancePolicySchema), async (req: Request, res: Response) => {
    try {
      const user = req.user as any;
      const orgProfileId = user?.claims?.metadata?.orgProfileId;
      if (!orgProfileId) {
        return res.status(400).json({ error: "Organization profile required" });
      }
      const policy = await storage.createAiGovernancePolicy({
        ...req.body,
        orgProfileId,
        createdBy: user?.claims?.sub,
      });
      res.status(201).json(policy);
    } catch (error) {
      logger.error("Error creating AI governance policy:", error);
      res.status(500).json({ error: "Failed to create policy" });
    }
  });

  // GET /api/ai-governance/policies/:id - Get specific policy
  app.get("/api/ai-governance/policies/:id", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const policy = await storage.getAiGovernancePolicy(id);
      if (!policy) {
        return res.status(404).json({ error: "Policy not found" });
      }
      res.json(policy);
    } catch (error) {
      logger.error("Error fetching AI governance policy:", error);
      res.status(500).json({ error: "Failed to fetch policy" });
    }
  });

  // PATCH /api/ai-governance/policies/:id - Update policy
  app.patch("/api/ai-governance/policies/:id", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const policy = await storage.updateAiGovernancePolicy(id, req.body);
      if (!policy) {
        return res.status(404).json({ error: "Policy not found" });
      }
      res.json(policy);
    } catch (error) {
      logger.error("Error updating AI governance policy:", error);
      res.status(500).json({ error: "Failed to update policy" });
    }
  });

  // DELETE /api/ai-governance/policies/:id - Delete policy
  app.delete("/api/ai-governance/policies/:id", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      await storage.deleteAiGovernancePolicy(id);
      res.json({ success: true });
    } catch (error) {
      logger.error("Error deleting AI governance policy:", error);
      res.status(500).json({ error: "Failed to delete policy" });
    }
  });
}
