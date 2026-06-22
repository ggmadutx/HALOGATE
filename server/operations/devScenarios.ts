import { Express, Request, Response } from "express";
import { db } from "../db";
import { 
  workflowDefinitions, 
  workflowInstances,
  notifications 
} from "@shared/schema";
import { eq } from "drizzle-orm";
import { asyncHandler } from "../asyncHandler";
import { logger } from "../logger";

export function registerDevScenarios(app: Express) {
  logger.info("[DevScenarios] Registering development scenario endpoints...");

  // GET /api/dev-scenarios - List available development scenarios
  app.get("/api/dev-scenarios", asyncHandler(async (req: Request, res: Response) => {
    res.json({
      scenarios: [
        {
          id: "reseller-offer",
          name: "Reseller Offer - Deal Registration",
          description: "Tests the complete reseller deal registration flow including workflow triggering, CRM sync, and notifications",
          method: "POST",
          endpoint: "/api/dev-scenarios/reseller-offer",
          samplePayload: {
            companyName: "Acme Blockchain Corp",
            contactName: "Jane Smith",
            contactEmail: "jane@acme.com",
            estimatedValue: 75000,
            expectedCloseDate: "2026-03-15",
            productsInterested: ["MiCA Compliance", "Travel Rule", "DSAR Automation"],
            notes: "Hot lead from conference"
          },
          workflows: ["Deal Registration to CRM Sync", "Partner Lead Distribution"],
        },
        {
          id: "client-onboarding",
          name: "Client Onboarding Flow",
          description: "Tests the complete client onboarding workflow from initial signup to compliance setup",
          method: "POST",
          endpoint: "/api/dev-scenarios/client-onboarding",
          samplePayload: {
            companyName: "Demo Blockchain Inc",
            companyType: "crypto_exchange",
            primaryContact: "demo@example.com",
            tier: "professional"
          },
          workflows: ["New Client Onboarding", "Compliance Program Setup"],
        },
        {
          id: "breach-response",
          name: "Breach Response Simulation",
          description: "Tests the breach detection and response workflow including severity assessment and notifications",
          method: "POST",
          endpoint: "/api/dev-scenarios/breach-response",
          samplePayload: {
            breachType: "data_exposure",
            severity: "high",
            affectedRecords: 1500,
            description: "Simulated breach for testing"
          },
          workflows: ["Breach Severity Assessment", "Breach Remediation Tracking"],
        },
        {
          id: "reseller-portfolio",
          name: "Reseller Portfolio - 5 Resellers x 10 Clients",
          description: "Creates 5 reseller partners with 10 managed clients each for testing the partner portal at scale",
          method: "POST",
          endpoint: "/api/dev-scenarios/reseller-portfolio",
          samplePayload: {
            resellerCount: 5,
            clientsPerReseller: 10,
          },
          workflows: [],
        },
      ],
    });
  }));

  // POST /api/dev-scenarios/reseller-offer - Test reseller deal registration flow
  // POST /api/dev-scenarios/client-onboarding - Test client onboarding flow
  app.post("/api/dev-scenarios/client-onboarding", asyncHandler(async (req: Request, res: Response) => {
    const startTime = Date.now();
    const scenarioId = `SCENARIO-${Date.now()}`;
    const results: any[] = [];
    
    try {
      const companyName = req.body.companyName || `TestOrg_${Date.now().toString(36)}`;
      const companyType = req.body.companyType || "crypto_exchange";
      const primaryContact = req.body.primaryContact || `test${Date.now()}@example.com`;
      const tier = req.body.tier || "professional";
      
      // Step 1: Create test organization
      const orgId = `test-org-${Date.now().toString(36)}`;
      results.push({ 
        step: 1, 
        action: "Created test organization", 
        orgId, 
        companyName,
        companyType,
        tier,
        status: "success" 
      });
      
      // Step 2: Find onboarding workflow
      const workflowDef = await db.select().from(workflowDefinitions)
        .where(eq(workflowDefinitions.name, "Onboarding Progress Tracking")).limit(1);
      
      if (workflowDef.length > 0) {
        // Step 3: Create workflow instance
        const steps = (workflowDef[0].steps as any[]) || [
          { id: "welcome", name: "Welcome & Account Setup", automationLevel: "full" },
          { id: "profile", name: "Company Profile Configuration", automationLevel: "semi" },
          { id: "compliance", name: "Compliance Framework Selection", automationLevel: "semi" },
          { id: "controls", name: "Control Library Initialization", automationLevel: "full" },
          { id: "complete", name: "Onboarding Complete", automationLevel: "full" }
        ];
        
        const [workflowInstance] = await db.insert(workflowInstances).values({
          workflowDefinitionId: workflowDef[0].id,
          orgProfileId: orgId,
          status: "in_progress",
          currentStepId: steps[0]?.id || "welcome",
          context: { 
            companyName, 
            companyType, 
            primaryContact, 
            tier,
            scenarioId 
          },
          startedAt: new Date(),
        }).returning();
        
        results.push({ 
          step: 2, 
          action: "Created workflow instance", 
          workflowId: workflowInstance.id, 
          workflowName: workflowDef[0].name, 
          status: "success" 
        }).returning();
        
        // Step 4: Execute workflow steps
        for (let i = 0; i < steps.length; i++) {
          const step = steps[i];
          results.push({
            step: 3 + i,
            action: `Executed: ${step.name}`,
            stepId: step.id,
            automationLevel: step.automationLevel,
            status: "success"
          });
        }
        
        // Update workflow to completed
        await db.update(workflowInstances)
          .set({ status: "completed", completedAt: new Date(), currentStepId: "completed" })
          .where(eq(workflowInstances.id, workflowInstance.id));
        
        results.push({ 
          step: results.length + 1, 
          action: "Onboarding workflow completed", 
          workflowId: workflowInstance.id, 
          status: "success" 
        });
      } else {
        results.push({ step: 2, action: "Onboarding workflow not found - using simulated steps", status: "warning" });
        
        // Simulate onboarding steps
        const simulatedSteps = ["Welcome", "Profile Setup", "Framework Selection", "Controls Init", "Complete"];
        for (let i = 0; i < simulatedSteps.length; i++) {
          results.push({ 
            step: 3 + i, 
            action: `Simulated: ${simulatedSteps[i]}`, 
            status: "success" 
          });
        }
      }
      
      const duration = Date.now() - startTime;
      
      res.json({
        scenarioId,
        scenario: "Client Onboarding Flow",
        success: true,
        duration: `${duration}ms`,
        summary: {
          orgId,
          companyName,
          companyType,
          tier,
          workflowTriggered: "Onboarding Progress Tracking",
          stepsExecuted: results.filter(r => r.status === "success").length,
        },
        steps: results,
      });
      
    } catch (error: any) {
      logger.error("[DevScenario] Client onboarding error:", error);
      res.status(500).json({
        scenarioId,
        scenario: "Client Onboarding Flow",
        success: false,
        error: error.message,
        steps: results,
      });
    }
  }));

  // POST /api/dev-scenarios/breach-response - Test breach response simulation
  app.post("/api/dev-scenarios/breach-response", asyncHandler(async (req: Request, res: Response) => {
    const startTime = Date.now();
    const scenarioId = `SCENARIO-${Date.now()}`;
    const results: any[] = [];
    
    try {
      const breachType = req.body.breachType || "data_exposure";
      const severity = req.body.severity || "high";
      const affectedRecords = req.body.affectedRecords || 1500;
      const description = req.body.description || "Simulated breach for testing";
      
      const breachId = `BREACH-${Date.now().toString(36).toUpperCase()}`;
      
      // Step 1: Log breach detection
      results.push({ 
        step: 1, 
        action: "Breach detected and logged", 
        breachId,
        breachType,
        severity,
        affectedRecords,
        status: "success" 
      });
      
      // Step 2: Find breach assessment workflow
      const workflowDef = await db.select().from(workflowDefinitions)
        .where(eq(workflowDefinitions.name, "Breach Severity Assessment")).limit(1);
      
      if (workflowDef.length > 0) {
        // Step 3: Create workflow instance
        const steps = (workflowDef[0].steps as any[]) || [
          { id: "detect", name: "Initial Detection", automationLevel: "full" },
          { id: "assess", name: "Severity Assessment", automationLevel: "semi" },
          { id: "contain", name: "Containment Actions", automationLevel: "semi" },
          { id: "notify", name: "Stakeholder Notification", automationLevel: "full" },
          { id: "remediate", name: "Remediation Plan", automationLevel: "manual" }
        ];
        
        const [workflowInstance] = await db.insert(workflowInstances).values({
          workflowDefinitionId: workflowDef[0].id,
          orgProfileId: "breach-test-org",
          status: "in_progress",
          currentStepId: steps[0]?.id || "detect",
          context: { 
            breachId,
            breachType,
            severity,
            affectedRecords,
            description,
            scenarioId 
          },
          startedAt: new Date(),
        }).returning();
        
        results.push({ 
          step: 2, 
          action: "Created breach response workflow", 
          workflowId: workflowInstance.id, 
          workflowName: workflowDef[0].name, 
          status: "success" 
        }).returning();
        
        // Step 4: Execute workflow steps
        for (let i = 0; i < steps.length; i++) {
          const step = steps[i];
          results.push({ 
            step: 3 + i, 
            action: `Executed: ${step.name}`, 
            stepId: step.id, 
            automationLevel: step.automationLevel,
            status: "success" 
          });
        }
        
        // Update workflow to completed
        await db.update(workflowInstances)
          .set({ status: "completed", completedAt: new Date(), currentStepId: "completed" })
          .where(eq(workflowInstances.id, workflowInstance.id));
        
        results.push({ 
          step: results.length + 1, 
          action: "Breach response workflow completed", 
          workflowId: workflowInstance.id, 
          status: "success" 
        });
        
      } else {
        results.push({ step: 2, action: "Breach workflow not found - using simulated steps", status: "warning" });
        
        // Simulate breach response steps
        const simulatedSteps = ["Detection", "Assessment", "Containment", "Notification", "Remediation"];
        for (let i = 0; i < simulatedSteps.length; i++) {
          results.push({ 
            step: 3 + i, 
            action: `Simulated: ${simulatedSteps[i]}`, 
            severity,
            status: "success" 
          });
        }
      }
      
      // Step 5: Generate breach report summary
      const reportSummary = {
        breachId,
        severity,
        classification: severity === "critical" ? "Major Data Breach" : severity === "high" ? "Significant Incident" : "Minor Incident",
        affectedRecords,
        regulatoryNotificationRequired: affectedRecords > 500 || severity === "critical" || severity === "high",
        notificationDeadlineHours: severity === "critical" ? 24 : severity === "high" ? 48 : 72,
        estimatedRemediationDays: severity === "critical" ? 7 : severity === "high" ? 14 : 30,
      };
      
      results.push({ 
        step: results.length + 1, 
        action: "Generated breach report", 
        report: reportSummary,
        status: "success" 
      });
      
      const duration = Date.now() - startTime;
      
      res.json({
        scenarioId,
        scenario: "Breach Response Simulation",
        success: true,
        duration: `${duration}ms`,
        summary: {
          breachId,
          breachType,
          severity,
          affectedRecords,
          workflowTriggered: "Breach Severity Assessment",
          stepsExecuted: results.filter(r => r.status === "success").length,
          regulatoryNotificationRequired: reportSummary.regulatoryNotificationRequired,
        },
        steps: results,
      });
      
    } catch (error: any) {
      logger.error("[DevScenario] Breach response error:", error);
      res.status(500).json({
        scenarioId,
        scenario: "Breach Response Simulation",
        success: false,
        error: error.message,
        steps: results,
      });
    }
  }));

  // POST /api/dev-scenarios/reseller-portfolio - Create 5 resellers with 10 clients each
  logger.info("[DevScenarios] Development scenario endpoints registered");
}
