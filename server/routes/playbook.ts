/**
 * Playbook Routes
 * 
 * Handles playbook scenario management:
 * - Scenario CRUD operations
 * - Phase and milestone tracking
 * - Action item management with change logging
 * - Seed operations for various playbook scenarios
 */

import type { Express, Request, Response } from "express";
import { storage } from "../storage";
import { isAuthenticated, requireRole } from "./shared/middleware";
import { logger } from "../logger";

export function registerPlaybookRoutes(app: Express): void {
  // Get all playbook scenarios
  app.get("/api/playbook/scenarios", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const scenarios = await storage.getPlaybookScenarios();
      res.json(scenarios);
    } catch (error) {
      logger.error("Error fetching playbook scenarios:", error);
      res.status(500).json({ error: "Failed to fetch scenarios" });
    }
  });

  // Get single scenario with all phases
  app.get("/api/playbook/scenarios/:id", isAuthenticated, async (req: Request, res: Response) => {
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
  });

  // Get phases for a scenario
  app.get("/api/playbook/scenarios/:scenarioId/phases", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const phases = await storage.getPlaybookPhases(req.params.scenarioId);
      res.json(phases);
    } catch (error) {
      logger.error("Error fetching phases:", error);
      res.status(500).json({ error: "Failed to fetch phases" });
    }
  });

  // Get milestones for a phase
  app.get("/api/playbook/phases/:phaseId/milestones", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const milestones = await storage.getPlaybookMilestones(req.params.phaseId);
      res.json(milestones);
    } catch (error) {
      logger.error("Error fetching milestones:", error);
      res.status(500).json({ error: "Failed to fetch milestones" });
    }
  });

  // Get action items for a milestone
  app.get("/api/playbook/milestones/:milestoneId/action-items", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const actionItems = await storage.getPlaybookActionItems(req.params.milestoneId);
      res.json(actionItems);
    } catch (error) {
      logger.error("Error fetching action items:", error);
      res.status(500).json({ error: "Failed to fetch action items" });
    }
  });

  // Update action item status (with change logging)
  app.patch("/api/playbook/action-items/:id", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), async (req: Request, res: Response) => {
    try {
      const { status, evidence, blockedReason, changeReason } = req.body;
      const user = req.user as any;
      
      const existing = await storage.getPlaybookActionItem(req.params.id);
      if (!existing) {
        return res.status(404).json({ error: "Action item not found" });
      }

      const updateData: any = {};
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

      // Log the change with all fields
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

      // Determine action type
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
  });

  // Update milestone status
  app.patch("/api/playbook/milestones/:id", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), async (req: Request, res: Response) => {
    try {
      const { status, changeReason } = req.body;
      const user = req.user as any;
      
      const existing = await storage.getPlaybookMilestone(req.params.id);
      if (!existing) {
        return res.status(404).json({ error: "Milestone not found" });
      }

      const updateData: any = { status };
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
  });

  // Update scenario status
  app.patch("/api/playbook/scenarios/:id", isAuthenticated, requireRole("admin", "halogate_admin", "compliance_officer", "dpo", "privacy_manager", "privacy_analyst", "owner"), async (req: Request, res: Response) => {
    try {
      const { status, progressPercent, changeReason } = req.body;
      const user = req.user as any;
      
      const existing = await storage.getPlaybookScenario(req.params.id);
      if (!existing) {
        return res.status(404).json({ error: "Scenario not found" });
      }

      const updateData: any = {};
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
  });

  // Get change logs for an entity
  app.get("/api/playbook/change-logs/:entityType/:entityId", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const logs = await storage.getPlaybookChangeLogs(req.params.entityType, req.params.entityId);
      res.json(logs);
    } catch (error) {
      logger.error("Error fetching change logs:", error);
      res.status(500).json({ error: "Failed to fetch change logs" });
    }
  });

  // ==================== SEED ROUTES ====================
  // These routes seed various playbook scenarios

  // Seed Company DeFi scenario
  app.post("/api/playbook/seed/chainlinkage", isAuthenticated, requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const scenario = await storage.seedChainLinkageScenario();
      res.json({ message: "Company DeFi scenario seeded successfully", scenario });
    } catch (error) {
      logger.error("Error seeding Company DeFi scenario:", error);
      res.status(500).json({ error: "Failed to seed scenario" });
    }
  });

  // Seed Consent Gate scenario
  app.post("/api/playbook/seed/consent-gate", isAuthenticated, requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const scenario = await storage.seedConsentGateScenario();
      res.json({ message: "Consent Gate scenario seeded successfully", scenario });
    } catch (error) {
      logger.error("Error seeding Consent Gate scenario:", error);
      res.status(500).json({ error: "Failed to seed scenario" });
    }
  });

  // Seed Breach Response scenario
  app.post("/api/playbook/seed/breach-response", isAuthenticated, requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const scenario = await storage.seedBreachResponseScenario();
      res.json({ message: "Breach Response scenario seeded successfully", scenario });
    } catch (error) {
      logger.error("Error seeding Breach Response scenario:", error);
      res.status(500).json({ error: "Failed to seed scenario" });
    }
  });

  // Seed DSAR Automation scenario
  app.post("/api/playbook/seed/dsar-automation", isAuthenticated, requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const scenario = await storage.seedDSARAutomationScenario();
      res.json({ message: "DSAR Automation scenario seeded successfully", scenario });
    } catch (error) {
      logger.error("Error seeding DSAR Automation scenario:", error);
      res.status(500).json({ error: "Failed to seed scenario" });
    }
  });

  // Seed Privacy Analytics scenario
  app.post("/api/playbook/seed/privacy-analytics", isAuthenticated, requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const scenario = await storage.seedPrivacyAnalyticsScenario();
      res.json({ message: "Privacy Analytics scenario seeded successfully", scenario });
    } catch (error) {
      logger.error("Error seeding Privacy Analytics scenario:", error);
      res.status(500).json({ error: "Failed to seed scenario" });
    }
  });

  // Seed M&A Due Diligence scenario
  app.post("/api/playbook/seed/ma-due-diligence", isAuthenticated, requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const scenario = await storage.seedMADueDiligenceScenario();
      res.json({ message: "M&A Due Diligence scenario seeded successfully", scenario });
    } catch (error) {
      logger.error("Error seeding M&A Due Diligence scenario:", error);
      res.status(500).json({ error: "Failed to seed scenario" });
    }
  });

  // Seed Employee Privacy scenario
  app.post("/api/playbook/seed/employee-privacy", isAuthenticated, requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const scenario = await storage.seedEmployeePrivacyScenario();
      res.json({ message: "Employee Privacy scenario seeded successfully", scenario });
    } catch (error) {
      logger.error("Error seeding Employee Privacy scenario:", error);
      res.status(500).json({ error: "Failed to seed scenario" });
    }
  });

  // Seed Smart Contract Privacy scenario
  app.post("/api/playbook/seed/smart-contract-privacy", isAuthenticated, requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const scenario = await storage.seedSmartContractPrivacyScenario();
      res.json({ message: "Smart Contract Privacy scenario seeded successfully", scenario });
    } catch (error) {
      logger.error("Error seeding Smart Contract Privacy scenario:", error);
      res.status(500).json({ error: "Failed to seed scenario" });
    }
  });

  // Seed DeFi Compliance scenario
  app.post("/api/playbook/seed/defi-compliance", isAuthenticated, requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const scenario = await storage.seedDeFiComplianceScenario();
      res.json({ message: "DeFi Compliance scenario seeded successfully", scenario });
    } catch (error) {
      logger.error("Error seeding DeFi Compliance scenario:", error);
      res.status(500).json({ error: "Failed to seed scenario" });
    }
  });

  // Seed Post-Quantum Cryptographic Transition scenario (SEC Spring 2025 Agenda)
  app.post("/api/playbook/seed/post-quantum", isAuthenticated, requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const scenario = await storage.seedPostQuantumScenario();
      res.json({ message: "Post-Quantum Cryptographic Transition scenario seeded successfully", scenario });
    } catch (error) {
      logger.error("Error seeding Post-Quantum scenario:", error);
      res.status(500).json({ error: "Failed to seed scenario" });
    }
  });

  // Seed Agentic AI Governance (NHI Framework) scenario
  app.post("/api/playbook/seed/agentic-ai", isAuthenticated, requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const scenario = await storage.seedAgenticAIScenario();
      res.json({ message: "Agentic AI Governance (NHI Framework) scenario seeded successfully", scenario });
    } catch (error) {
      logger.error("Error seeding Agentic AI scenario:", error);
      res.status(500).json({ error: "Failed to seed scenario" });
    }
  });

  // Seed TradFi Institutional On-Ramp scenario
  app.post("/api/playbook/seed/tradfi-onramp", isAuthenticated, requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const scenario = await storage.seedTradFiOnRampScenario();
      res.json({ message: "TradFi Institutional On-Ramp scenario seeded successfully", scenario });
    } catch (error) {
      logger.error("Error seeding TradFi On-Ramp scenario:", error);
      res.status(500).json({ error: "Failed to seed scenario" });
    }
  });

  // Seed ZKP-KYC Compliance scenario (Privacy-Preserving Identity)
  app.post("/api/playbook/seed/zkp-kyc", isAuthenticated, requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const scenario = await storage.seedZKPKYCScenario();
      res.json({ message: "ZKP-KYC Compliance scenario seeded successfully", scenario });
    } catch (error) {
      logger.error("Error seeding ZKP-KYC scenario:", error);
      res.status(500).json({ error: "Failed to seed scenario" });
    }
  });
}
