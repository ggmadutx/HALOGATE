import type { Express, Request, Response } from "express";
import { z } from "zod";
import { logger } from "../logger";
import { storage } from "../storage";
import { asyncHandler } from "../asyncHandler";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { createValidateBody as validateBody } from "../security/inputValidation";

const playbackActionItemUpdateSchema = z.object({
  status: z.enum(["pending", "in_progress", "completed", "blocked", "deferred"]).optional(),
  evidence: z.string().max(10000).optional(),
  blockedReason: z.string().max(2000).optional(),
  changeReason: z.string().max(2000).optional(),
});

const playbackMilestoneUpdateSchema = z.object({
  status: z.enum(["pending", "in_progress", "completed", "at_risk", "blocked"]).optional(),
  changeReason: z.string().max(2000).optional(),
});

const playbackScenarioUpdateSchema = z.object({
  status: z.string().max(50).optional(),
  changeReason: z.string().max(2000).optional(),
});

export function registerPlaybookRoutes(app: Express) {
  app.get(
    "/api/playbook/scenarios",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const scenarios = await storage.getPlaybookScenarios();
        res.json(scenarios);
      } catch (error) {
        logger.error("Error fetching playbook scenarios:", error);
        res.status(500).json({ error: "Failed to fetch scenarios" });
      }
    }),
  );

  app.get(
    "/api/playbook/scenarios/:id",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const scenario = await storage.getPlaybookScenario(req.params.id);
        if (!scenario) {
          return res.status(404).json({ error: "Scenario not found" });
        }
        const phases = await storage.getPlaybookPhases(scenario.id);
        res.json({ ...scenario, phases });
      } catch (error) {
        logger.error("Error fetching scenario:", error);
        res.status(500).json({ error: "Failed to fetch scenario" });
      }
    }),
  );

  app.get(
    "/api/playbook/scenarios/:scenarioId/phases",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const phases = await storage.getPlaybookPhases(req.params.scenarioId);
        res.json(phases);
      } catch (error) {
        logger.error("Error fetching phases:", error);
        res.status(500).json({ error: "Failed to fetch phases" });
      }
    }),
  );

  app.get(
    "/api/playbook/phases/:phaseId/milestones",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const milestones = await storage.getPlaybookMilestones(req.params.phaseId);
        res.json(milestones);
      } catch (error) {
        logger.error("Error fetching milestones:", error);
        res.status(500).json({ error: "Failed to fetch milestones" });
      }
    }),
  );

  app.get(
    "/api/playbook/milestones/:milestoneId/action-items",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const actionItems = await storage.getPlaybookActionItems(req.params.milestoneId);
        res.json(actionItems);
      } catch (error) {
        logger.error("Error fetching action items:", error);
        res.status(500).json({ error: "Failed to fetch action items" });
      }
    }),
  );

  app.patch(
    "/api/playbook/action-items/:id",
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
    validateBody(playbackActionItemUpdateSchema),
    async (req: Request, res: Response) => {
      try {
        const { status, evidence, blockedReason, changeReason } = req.body;
        const user = req.user as any;

        const existing = await storage.getPlaybookActionItem(req.params.id);
        if (!existing) {
          return res.status(404).json({ error: "Action item not found" });
        }

        const updateData: Record<string, string | number | boolean | null> = {};
        if (status) {
          updateData.status = status;
          if (status === "completed") {
            updateData.completedAt = new Date();
            updateData.completedBy = user.id;
          }
        }
        if (evidence) updateData.evidence = evidence;
        if (blockedReason) updateData.blockedReason = blockedReason;

        const updated = await storage.updatePlaybookActionItem(req.params.id, updateData);

        const previousValue: Record<string, any> = { status: existing.status };
        const newValue: Record<string, any> = {};

        if (status) {
          previousValue.status = existing.status;
          newValue.status = updateData.status;
        }
        if (evidence !== undefined) {
          previousValue.evidence = existing.evidence;
          newValue.evidence = evidence;
        }
        if (blockedReason !== undefined) {
          previousValue.blockedReason = existing.blockedReason;
          newValue.blockedReason = blockedReason;
        }
        if (updateData.completedAt) {
          newValue.completedAt = updateData.completedAt;
          newValue.completedBy = updateData.completedBy;
        }

        let action = "updated";
        if (status === "completed") action = "completed";
        else if (status && status !== existing.status) action = "status_changed";
        else if (evidence !== undefined) action = "evidence_added";

        await storage.createPlaybookChangeLog({
          entityType: "action_item",
          entityId: req.params.id,
          action,
          previousValue,
          newValue,
          changedBy: user.id,
          changeReason: changeReason || null,
        });

        res.json(updated);
      } catch (error) {
        logger.error("Error updating action item:", error);
        res.status(500).json({ error: "Failed to update action item" });
      }
    },
  );

  app.patch(
    "/api/playbook/milestones/:id",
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
    validateBody(playbackMilestoneUpdateSchema),
    async (req: Request, res: Response) => {
      try {
        const { status, changeReason } = req.body;
        const user = req.user as any;

        const existing = await storage.getPlaybookMilestone(req.params.id);
        if (!existing) {
          return res.status(404).json({ error: "Milestone not found" });
        }

        const updateData: Record<string, string | number | boolean | null> = { status };
        if (status === "completed") {
          updateData.completedAt = new Date();
          updateData.completedBy = user.id;
        }

        const updated = await storage.updatePlaybookMilestone(req.params.id, updateData);

        const newValue: Record<string, any> = { status };
        if (updateData.completedAt) {
          newValue.completedAt = updateData.completedAt;
          newValue.completedBy = updateData.completedBy;
        }

        await storage.createPlaybookChangeLog({
          entityType: "milestone",
          entityId: req.params.id,
          action: status === "completed" ? "completed" : "status_changed",
          previousValue: { status: existing.status },
          newValue,
          changedBy: user.id,
          changeReason: changeReason || null,
        });

        res.json(updated);
      } catch (error) {
        logger.error("Error updating milestone:", error);
        res.status(500).json({ error: "Failed to update milestone" });
      }
    },
  );

  app.patch(
    "/api/playbook/scenarios/:id",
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
    validateBody(playbackScenarioUpdateSchema),
    async (req: Request, res: Response) => {
      try {
        const { status, progressPercent, changeReason } = req.body;
        const user = req.user as any;

        const existing = await storage.getPlaybookScenario(req.params.id);
        if (!existing) {
          return res.status(404).json({ error: "Scenario not found" });
        }

        const updateData: Record<string, string | number | boolean | null> = {};
        if (status) {
          updateData.status = status;
          if (status === "in_progress" && !existing.startedAt) {
            updateData.startedAt = new Date();
          }
          if (status === "completed") {
            updateData.completedAt = new Date();
          }
        }
        if (progressPercent !== undefined) updateData.progressPercent = progressPercent;

        const updated = await storage.updatePlaybookScenario(req.params.id, updateData);

        await storage.createPlaybookChangeLog({
          entityType: "scenario",
          entityId: req.params.id,
          action: "status_changed",
          previousValue: { status: existing.status, progressPercent: existing.progressPercent },
          newValue: { status: updateData.status, progressPercent: updateData.progressPercent },
          changedBy: user.id,
          changeReason: changeReason || null,
        });

        res.json(updated);
      } catch (error) {
        logger.error("Error updating scenario:", error);
        res.status(500).json({ error: "Failed to update scenario" });
      }
    },
  );

  app.get(
    "/api/playbook/change-logs/:entityType/:entityId",
    isAuthenticated,
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const logs = await storage.getPlaybookChangeLogs(
          req.params.entityType,
          req.params.entityId,
        );
        res.json(logs);
      } catch (error) {
        logger.error("Error fetching change logs:", error);
        res.status(500).json({ error: "Failed to fetch change logs" });
      }
    }),
  );

  app.post(
    "/api/playbook/seed/chainlinkage",
    isAuthenticated,
    requireRole("admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const scenario = await storage.seedChainLinkageScenario();
        res.json({ message: "Company DeFi scenario seeded successfully", scenario });
      } catch (error) {
        logger.error("Error seeding Company DeFi scenario:", error);
        res.status(500).json({ error: "Failed to seed scenario" });
      }
    }),
  );

  app.post(
    "/api/playbook/seed/consent-gate",
    isAuthenticated,
    requireRole("admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const scenario = await storage.seedConsentGateScenario();
        res.json({ message: "Consent Gate Lifecycle scenario seeded successfully", scenario });
      } catch (error) {
        logger.error("Error seeding Consent Gate scenario:", error);
        res.status(500).json({ error: "Failed to seed scenario" });
      }
    }),
  );

  app.post(
    "/api/playbook/seed/breach-response",
    isAuthenticated,
    requireRole("admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const scenario = await storage.seedBreachResponseScenario();
        res.json({ message: "Privacy Breach Response scenario seeded successfully", scenario });
      } catch (error) {
        logger.error("Error seeding Breach Response scenario:", error);
        res.status(500).json({ error: "Failed to seed scenario" });
      }
    }),
  );

  app.post(
    "/api/playbook/seed/dsar-automation",
    isAuthenticated,
    requireRole("admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const scenario = await storage.seedDSARAutomationScenario();
        res.json({ message: "DSAR Automation scenario seeded successfully", scenario });
      } catch (error) {
        logger.error("Error seeding DSAR Automation scenario:", error);
        res.status(500).json({ error: "Failed to seed scenario" });
      }
    }),
  );

  app.post(
    "/api/playbook/seed/privacy-analytics",
    isAuthenticated,
    requireRole("admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const scenario = await storage.seedPrivacyAnalyticsScenario();
        res.json({
          message: "Privacy-Preserving Analytics scenario seeded successfully",
          scenario,
        });
      } catch (error) {
        logger.error("Error seeding Privacy Analytics scenario:", error);
        res.status(500).json({ error: "Failed to seed scenario" });
      }
    }),
  );

  app.post(
    "/api/playbook/seed/ma-due-diligence",
    isAuthenticated,
    requireRole("admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const scenario = await storage.seedMADueDiligenceScenario();
        res.json({ message: "M&A Privacy Due Diligence scenario seeded successfully", scenario });
      } catch (error) {
        logger.error("Error seeding M&A Due Diligence scenario:", error);
        res.status(500).json({ error: "Failed to seed scenario" });
      }
    }),
  );

  app.post(
    "/api/playbook/seed/employee-privacy",
    isAuthenticated,
    requireRole("admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const scenario = await storage.seedEmployeePrivacyScenario();
        res.json({ message: "Employee Privacy Program scenario seeded successfully", scenario });
      } catch (error) {
        logger.error("Error seeding Employee Privacy scenario:", error);
        res.status(500).json({ error: "Failed to seed scenario" });
      }
    }),
  );

  app.post(
    "/api/playbook/seed/smart-contract-privacy",
    isAuthenticated,
    requireRole("admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const scenario = await storage.seedSmartContractPrivacyScenario();
        res.json({ message: "Smart Contract Privacy scenario seeded successfully", scenario });
      } catch (error) {
        logger.error("Error seeding Smart Contract Privacy scenario:", error);
        res.status(500).json({ error: "Failed to seed scenario" });
      }
    }),
  );

  app.post(
    "/api/playbook/seed/defi-compliance",
    isAuthenticated,
    requireRole("admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const scenario = await storage.seedDeFiComplianceScenario();
        res.json({ message: "DeFi Compliance scenario seeded successfully", scenario });
      } catch (error) {
        logger.error("Error seeding DeFi Compliance scenario:", error);
        res.status(500).json({ error: "Failed to seed scenario" });
      }
    }),
  );

  app.post(
    "/api/playbook/seed/post-quantum",
    isAuthenticated,
    requireRole("admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const scenario = await storage.seedPostQuantumScenario();
        res.json({ message: "Post-Quantum Readiness scenario seeded successfully", scenario });
      } catch (error) {
        logger.error("Error seeding Post-Quantum scenario:", error);
        res.status(500).json({ error: "Failed to seed scenario" });
      }
    }),
  );

  app.post(
    "/api/playbook/seed/agentic-ai",
    isAuthenticated,
    requireRole("admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const scenario = await storage.seedAgenticAIScenario();
        res.json({ message: "Agentic AI Governance scenario seeded successfully", scenario });
      } catch (error) {
        logger.error("Error seeding Agentic AI scenario:", error);
        res.status(500).json({ error: "Failed to seed scenario" });
      }
    }),
  );

  app.post(
    "/api/playbook/seed/tradfi-onramp",
    isAuthenticated,
    requireRole("admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const scenario = await storage.seedTradFiOnRampScenario();
        res.json({ message: "TradFi Onramp scenario seeded successfully", scenario });
      } catch (error) {
        logger.error("Error seeding TradFi Onramp scenario:", error);
        res.status(500).json({ error: "Failed to seed scenario" });
      }
    }),
  );

  app.post(
    "/api/playbook/seed/zkp-kyc",
    isAuthenticated,
    requireRole("admin"),
    asyncHandler(async (req: Request, res: Response) => {
      try {
        const scenario = await storage.seedZKPKYCScenario();
        res.json({ message: "ZKP KYC scenario seeded successfully", scenario });
      } catch (error) {
        logger.error("Error seeding ZKP KYC scenario:", error);
        res.status(500).json({ error: "Failed to seed scenario" });
      }
    }),
  );
}
