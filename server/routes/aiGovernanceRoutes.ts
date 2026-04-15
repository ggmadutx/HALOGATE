import { Express, Request, Response } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { requireRole, validateBody, logAuditEvent } from "./helpers";
import { AiGovernanceService } from "../services/aiGovernanceService";
import { logger } from "../logger";
import { 
  insertAiSystemSchema, 
  insertAiAssessmentSchema, 
  insertBiasTestSchema, 
  insertTrainingDatasetSchema, 
  insertAiRiskAssessmentSchema, 
  insertAiGovernancePolicySchema 
} from "@shared/schema";
import { getSecureOrgProfileIdFromDb } from "../lib/secureOrgProfile";
import { asyncHandler } from "../asyncHandler";

export function registerAiGovernanceRoutes(app: Express) {
  /**
   * GET /api/ai-governance/systems
   * List all AI systems for the organization
   */
  app.get("/api/ai-governance/systems", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });
      
      const systems = await AiGovernanceService.getSystems(orgProfileId);
      res.json(systems);
    } catch (error) {
      logger.error("Error fetching AI systems:", error);
      res.status(500).json({ error: "Failed to fetch AI systems" });
    }
  });

  /**
   * POST /api/ai-governance/systems
   * Register a new AI system
   */
  app.post("/api/ai-governance/systems", isAuthenticated, requireRole("admin", "compliance_officer", "dpo", "privacy_manager"), validateBody(insertAiSystemSchema), asyncHandler(async (req: Request, res: Response) => {
    try {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });
      
      const system = await AiGovernanceService.createSystem({ ...req.body, orgProfileId });
      await logAuditEvent(req, "CREATE", "ai_system", system.id, `Registered AI system: ${system.name}`);
      res.status(201).json(system);
    } catch (error) {
      logger.error("Error registering AI system:", error);
      res.status(500).json({ error: "Failed to register AI system" });
    }
  }));

  /**
   * GET /api/ai-governance/systems/:id/assessments
   */
  app.get("/api/ai-governance/systems/:id/assessments", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const assessments = await AiGovernanceService.getAssessments(req.params.id);
      res.json(assessments);
    } catch (error) {
      logger.error("Error fetching AI assessments:", error);
      res.status(500).json({ error: "Failed to fetch AI assessments" });
    }
  });

  /**
   * POST /api/ai-governance/systems/:id/assessments
   */
  app.post("/api/ai-governance/systems/:id/assessments", isAuthenticated, validateBody(insertAiAssessmentSchema), asyncHandler(async (req: Request, res: Response) => {
    const assessment = await AiGovernanceService.createAssessment({ ...req.body, aiSystemId: req.params.id });
    res.status(201).json(assessment);
  }));

  /**
   * GET /api/ai-governance/systems/:id/bias-tests
   */
  app.get("/api/ai-governance/systems/:id/bias-tests", isAuthenticated, async (req: Request, res: Response) => {
    const tests = await AiGovernanceService.getBiasTests(req.params.id);
    res.json(tests);
  });

  /**
   * POST /api/ai-governance/systems/:id/bias-tests
   */
  app.post("/api/ai-governance/systems/:id/bias-tests", isAuthenticated, validateBody(insertBiasTestSchema), asyncHandler(async (req: Request, res: Response) => {
    const test = await AiGovernanceService.createBiasTest({ ...req.body, aiSystemId: req.params.id });
    res.status(201).json(test);
  }));

  /**
   * GET /api/ai-governance/systems/:id/datasets
   */
  app.get("/api/ai-governance/systems/:id/datasets", isAuthenticated, async (req: Request, res: Response) => {
    const datasets = await AiGovernanceService.getDatasets(req.params.id);
    res.json(datasets);
  });

  /**
   * POST /api/ai-governance/systems/:id/datasets
   */
  app.post("/api/ai-governance/systems/:id/datasets", isAuthenticated, validateBody(insertTrainingDatasetSchema), asyncHandler(async (req: Request, res: Response) => {
    const dataset = await AiGovernanceService.createDataset({ ...req.body, aiSystemId: req.params.id });
    res.status(201).json(dataset);
  }));

  /**
   * AI Governance Policies
   */
  app.get("/api/ai-governance/policies", isAuthenticated, async (req: Request, res: Response) => {
    const orgProfileId = await getSecureOrgProfileIdFromDb(req);
    if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });
    const policies = await AiGovernanceService.getPolicies(orgProfileId);
    res.json(policies);
  });

  app.post("/api/ai-governance/policies", isAuthenticated, validateBody(insertAiGovernancePolicySchema), asyncHandler(async (req: Request, res: Response) => {
    const orgProfileId = await getSecureOrgProfileIdFromDb(req);
    if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });
    const policy = await AiGovernanceService.createPolicy({ ...req.body, orgProfileId });
    res.status(201).json(policy);
  }));

  app.get("/api/ai-governance/policies/:id", isAuthenticated, async (req: Request, res: Response) => {
    const orgProfileId = await getSecureOrgProfileIdFromDb(req);
    if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });
    const policy = await AiGovernanceService.getPolicies(orgProfileId);
    const found = (policy as any[]).find(p => p.id === req.params.id);
    if (!found) return res.status(404).json({ error: "Policy not found" });
    res.json(found);
  });

  app.patch("/api/ai-governance/policies/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const orgProfileId = await getSecureOrgProfileIdFromDb(req);
    if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });
    const updated = await AiGovernanceService.updatePolicy(req.params.id, orgProfileId, req.body);
    res.json(updated);
  }));

  app.delete("/api/ai-governance/policies/:id", isAuthenticated, asyncHandler(async (req: Request, res: Response) => {
    const orgProfileId = await getSecureOrgProfileIdFromDb(req);
    if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });
    await AiGovernanceService.deletePolicy(req.params.id, orgProfileId);
    res.json({ success: true });
  }));
}
