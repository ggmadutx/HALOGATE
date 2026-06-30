import { Express, Request, Response } from "express";
import { isAuthenticated } from "../replit_integrations/auth";
import { requireRole, validateBody, logAuditEvent } from "./helpers";
import { aiGovernanceService } from "../services/aiGovernanceService";
import { aiGovernanceExporterService } from "../services/aiGovernanceExporterService";
import { logger } from "../logger";
import {
  insertAiSystemSchema,
  insertAiAssessmentSchema,
  insertBiasTestSchema,
  insertTrainingDatasetSchema,
  insertAiRiskAssessmentSchema,
  insertAiGovernancePolicySchema,
  insertAiSystemControlMappingSchema,
} from "@shared/schema";
import { getSecureOrgProfileIdFromDb } from "../lib/secureOrgProfile";
import { asyncHandler } from "../asyncHandler";
import { aiGovernanceHardBlock, requireGovernanceRole } from '../../../../server/middleware/aiGovernanceGuard";

export function registerAiGovernanceRoutes(app: Express) {
  /**
   * GET /api/ai-governance/systems
   * List all AI systems for the organization
   */
  app.get("/api/ai-governance/systems", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

      const systems = await aiGovernanceService.getSystems(orgProfileId);

      // Filter out unapproved systems for non-governance roles
      const user = req.user as any;
      const role = user?.role || "viewer";
      const isGovernanceRole = [
        "admin",
        "compliance_officer",
        "dpo",
        "security_architect",
        "halogate_admin",
      ].includes(role);

      const filteredSystems = isGovernanceRole
        ? systems
        : (systems as any[]).filter((s) => s.status === "approved" || s.status === "active");

      res.json(filteredSystems);
    } catch (error) {
      logger.error("Error fetching AI systems:", error);
      res.status(500).json({ error: "Failed to fetch AI systems" });
    }
  });

  /**
   * GET /api/ai-governance/systems/:id
   */
  app.get(
    "/api/ai-governance/systems/:id",
    isAuthenticated,
    aiGovernanceHardBlock,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

      const system = await aiGovernanceService.getSystemById(req.params.id, orgProfileId);
      if (!system) return res.status(404).json({ error: "AI system not found" });

      res.json(system);
    }),
  );

  /**
   * POST /api/ai-governance/systems
   * Register a new AI system
   */
  app.post(
    "/api/ai-governance/systems",
    isAuthenticated,
    requireRole("admin", "compliance_officer", "dpo", "privacy_manager"),
    validateBody(insertAiSystemSchema),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const orgProfileId = await getSecureOrgProfileIdFromDb(req);
        if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

        const user = req.user as any;
        const system = await aiGovernanceService.createSystem(orgProfileId, user.role, {
          ...req.body,
          orgProfileId,
        });
        await logAuditEvent(
          req,
          "CREATE",
          "ai_system",
          system.id,
          `Registered AI system: ${system.name}`,
        );
        res.status(201).json(system);
      } catch (error) {
        logger.error("Error registering AI system:", error);
        res.status(500).json({ error: "Failed to register AI system" });
      }
    }),
  );

  /**
   * GET /api/ai-governance/systems/:id/assessments
   */
  app.get(
    "/api/ai-governance/systems/:id/assessments",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = await getSecureOrgProfileIdFromDb(req);
        if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });
        const assessments = await aiGovernanceService.getAssessments(req.params.id, orgProfileId);
        res.json(assessments);
      } catch (error) {
        logger.error("Error fetching AI assessments:", error);
        res.status(500).json({ error: "Failed to fetch AI assessments" });
      }
    },
  );

  /**
   * POST /api/ai-governance/systems/:id/assessments
   */
  app.post(
    "/api/ai-governance/systems/:id/assessments",
    isAuthenticated,
    validateBody(insertAiAssessmentSchema),
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      const user = req.user as any;
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });
      const assessment = await aiGovernanceService.createAssessment(orgProfileId, user.role, {
        ...req.body,
        aiSystemId: req.params.id,
      });
      res.status(201).json(assessment);
    }),
  );

  /**
   * GET /api/ai-governance/systems/:id/bias-tests
   */
  app.get(
    "/api/ai-governance/systems/:id/bias-tests",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = await getSecureOrgProfileIdFromDb(req);
        if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });
        const tests = await aiGovernanceService.getBiasTests(req.params.id, orgProfileId);
        res.json(tests);
      } catch (error) {
        logger.error("Error fetching bias tests:", error);
        res.status(500).json({ error: "Failed to fetch bias tests" });
      }
    },
  );

  /**
   * POST /api/ai-governance/systems/:id/bias-tests
   */
  app.post(
    "/api/ai-governance/systems/:id/bias-tests",
    isAuthenticated,
    validateBody(insertBiasTestSchema),
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      const user = req.user as any;
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });
      const test = await aiGovernanceService.createBiasTest(orgProfileId, user.role, {
        ...req.body,
        aiSystemId: req.params.id,
      });
      res.status(201).json(test);
    }),
  );

  /**
   * GET /api/ai-governance/systems/:id/datasets
   */
  app.get(
    "/api/ai-governance/systems/:id/datasets",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = await getSecureOrgProfileIdFromDb(req);
        if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });
        const datasets = await aiGovernanceService.getDatasets(req.params.id, orgProfileId);
        res.json(datasets);
      } catch (error) {
        logger.error("Error fetching training datasets:", error);
        res.status(500).json({ error: "Failed to fetch training datasets" });
      }
    },
  );

  /**
   * POST /api/ai-governance/systems/:id/datasets
   */
  app.post(
    "/api/ai-governance/systems/:id/datasets",
    isAuthenticated,
    validateBody(insertTrainingDatasetSchema),
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      const user = req.user as any;
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });
      const dataset = await aiGovernanceService.createDataset(orgProfileId, user.role, {
        ...req.body,
        aiSystemId: req.params.id,
      });
      res.status(201).json(dataset);
    }),
  );

  /**
   * AI Governance Lifecycle Actions
   */
  app.patch(
    "/api/ai-governance/systems/:id/submit",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      const user = req.user as any;
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

      const updated = await aiGovernanceService.submitSystemForReview(
        req.params.id,
        orgProfileId,
        user.role,
      );
      await logAuditEvent(
        req,
        "UPDATE",
        "ai_system",
        req.params.id,
        `Submitted AI system for review`,
      );
      res.json(updated);
    }),
  );

  app.post(
    "/api/ai-governance/systems/:id/approve",
    isAuthenticated,
    requireGovernanceRole,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

      const user = req.user as any;
      const updated = await aiGovernanceService.approveSystem(
        req.params.id,
        orgProfileId,
        user.role,
        user.id,
        req.body.notes,
      );
      await logAuditEvent(
        req,
        "APPROVE",
        "ai_system",
        req.params.id,
        `Approved AI system: ${updated.name}`,
      );
      res.json(updated);
    }),
  );

  app.post(
    "/api/ai-governance/systems/:id/reject",
    isAuthenticated,
    requireGovernanceRole,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

      const user = req.user as any;
      const updated = await aiGovernanceService.rejectSystem(
        req.params.id,
        orgProfileId,
        user.role,
        user.id,
        req.body.notes,
      );
      await logAuditEvent(
        req,
        "REJECT",
        "ai_system",
        req.params.id,
        `Rejected AI system: ${updated.name}`,
      );
      res.json(updated);
    }),
  );

  /**
   * GET /api/ai-governance/systems/:id/risk-assessments
   */
  app.get(
    "/api/ai-governance/systems/:id/risk-assessments",
    isAuthenticated,
    async (req: Request, res: Response) => {
      try {
        const orgProfileId = await getSecureOrgProfileIdFromDb(req);
        if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });
        const assessments = await aiGovernanceService.getRiskAssessments(
          req.params.id,
          orgProfileId,
        );
        res.json(assessments);
      } catch (error) {
        logger.error("Error fetching AI risk assessments:", error);
        res.status(500).json({ error: "Failed to fetch AI risk assessments" });
      }
    },
  );

  /**
   * POST /api/ai-governance/systems/:id/risk-assessments
   */
  app.post(
    "/api/ai-governance/systems/:id/risk-assessments",
    isAuthenticated,
    validateBody(insertAiRiskAssessmentSchema),
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      const user = req.user as any;
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });
      const assessment = await aiGovernanceService.createRiskAssessment(orgProfileId, user.role, {
        ...req.body,
        aiSystemId: req.params.id,
      });
      res.status(201).json(assessment);
    }),
  );

  app.post(
    "/api/ai-governance/risk-assessments/:id/approve",
    isAuthenticated,
    requireGovernanceRole,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });
      const user = req.user as any;
      const updated = await aiGovernanceService.approveRiskAssessment(
        req.params.id,
        orgProfileId,
        user.role,
        user.id,
        req.body.notes,
      );
      res.json(updated);
    }),
  );

  app.post(
    "/api/ai-governance/risk-assessments/:id/reject",
    isAuthenticated,
    requireGovernanceRole,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });
      const user = req.user as any;
      const updated = await aiGovernanceService.rejectRiskAssessment(
        req.params.id,
        orgProfileId,
        user.role,
        user.id,
        req.body.notes,
      );
      res.json(updated);
    }),
  );

  /**
   * AI Governance Policies
   */
  app.get("/api/ai-governance/policies", isAuthenticated, async (req: Request, res: Response) => {
    const orgProfileId = await getSecureOrgProfileIdFromDb(req);
    if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });
    const policies = await aiGovernanceService.getPolicies(orgProfileId);
    res.json(policies);
  });

  app.post(
    "/api/ai-governance/policies",
    isAuthenticated,
    validateBody(insertAiGovernancePolicySchema),
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      const user = req.user as any;
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });
      const policy = await aiGovernanceService.createPolicy(orgProfileId, user.role, {
        ...req.body,
        orgProfileId,
      });
      res.status(201).json(policy);
    }),
  );

  app.get(
    "/api/ai-governance/policies/:id",
    isAuthenticated,
    async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });
      const policy = await aiGovernanceService.getPolicies(orgProfileId);
      const found = (policy as any[]).find((p) => p.id === req.params.id);
      if (!found) return res.status(404).json({ error: "Policy not found" });
      res.json(found);
    },
  );

  app.patch(
    "/api/ai-governance/policies/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      const user = req.user as any;
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });
      const updated = await aiGovernanceService.updatePolicy(
        req.params.id,
        orgProfileId,
        user.role,
        req.body,
      );
      res.json(updated);
    }),
  );

  app.delete(
    "/api/ai-governance/policies/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      const user = req.user as any;
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });
      await aiGovernanceService.deletePolicy(req.params.id, orgProfileId, user.role);
      res.json({ success: true });
    }),
  );

  /**
   * AI System Control Mappings
   */
  app.get(
    "/api/ai-governance/systems/:id/control-mappings",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

      const mappings = await aiGovernanceService.getControlMappings(req.params.id, orgProfileId);
      res.json(mappings);
    }),
  );

  app.post(
    "/api/ai-governance/control-mappings",
    isAuthenticated,
    validateBody(insertAiSystemControlMappingSchema),
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      const user = req.user as any;
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

      const mapping = await aiGovernanceService.createControlMapping(orgProfileId, user.role, {
        ...req.body,
        orgProfileId,
      });
      res.status(201).json(mapping);
    }),
  );

  app.patch(
    "/api/ai-governance/control-mappings/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      const user = req.user as any;
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

      const updated = await aiGovernanceService.updateControlMapping(
        req.params.id,
        orgProfileId,
        user.role,
        req.body,
      );
      res.json(updated);
    }),
  );

  /**
   * POST /api/ai-governance/reporting/export
   * Generates a premium PDF report for MILA or EU AI Act
   */
  app.post(
    "/api/ai-governance/reporting/export",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

      const { reportType } = req.body; // 'mila' or 'eu-ai-act'
      if (!["mila", "eu-ai-act"].includes(reportType)) {
        return res.status(400).json({ error: "Invalid report type" });
      }

      const pdfBuffer = await aiGovernanceExporterService.exportAiGovernancePdf(
        orgProfileId,
        reportType,
      );

      const filename =
        reportType === "mila"
          ? `HALOGATE_MILA_Forensic_Report_${new Date().toISOString().split("T")[0]}.pdf`
          : `HALOGATE_EU_AI_Act_Readiness_${new Date().toISOString().split("T")[0]}.pdf`;

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      res.send(pdfBuffer);
    }),
  );

  /**
   * AI Governance Aggregated Reporting
   */
  app.get(
    "/api/ai-governance/reporting/summary",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

      const summary = await aiGovernanceService.getGovernanceReportSummary(orgProfileId);
      res.json(summary);
    }),
  );

  app.post(
    "/api/ai-governance/reporting/certify",
    isAuthenticated,
    requireGovernanceRole,
    asyncHandler(async (req: Request, res: Response) => {
      const orgProfileId = await getSecureOrgProfileIdFromDb(req);
      if (!orgProfileId) return res.status(403).json({ error: "Organization context required" });

      const summary = await aiGovernanceService.getGovernanceReportSummary(orgProfileId);
      const user = req.user as any;

      // Anchor in Forensic Ledger
      const { forensicLedgerService } = await import("../services/forensicLedgerService");
      const cert = await forensicLedgerService.logAgentDecision(
        "mila-enforcement-agent",
        "GOVERNANCE_POSTURE_CERTIFIED",
        {
          summary,
          certifiedBy: user.id,
          notes: req.body.notes || "Q3 Audit Readiness Certification",
        },
        orgProfileId,
        { confidence: 1.0, logicBranch: "executive-certification" },
      );

      res.json({ success: true, certificationId: cert.id });
    }),
  );
}
