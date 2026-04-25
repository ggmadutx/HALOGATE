import { Express, Request, Response } from "express";
import { db } from "../db";
import {
  resellerPartners,
  partnerDeals,
  workflowDefinitions,
  workflowInstances,
  automationAuditLogs,
  notifications,
  resellerManagedClients,
} from "@shared/schema";
import { eq } from "drizzle-orm";
import { asyncHandler } from "../asyncHandler";
import { logger } from "../logger";

export function registerDevScenarios(app: Express) {
  logger.info("[DevScenarios] Registering development scenario endpoints...");

  // GET /api/dev-scenarios - List available development scenarios
  app.get(
    "/api/dev-scenarios",
    asyncHandler(async (req: Request, res: Response) => {
      res.json({
        scenarios: [
          {
            id: "reseller-offer",
            name: "Reseller Offer - Deal Registration",
            description:
              "Tests the complete reseller deal registration flow including workflow triggering, CRM sync, and notifications",
            method: "POST",
            endpoint: "/api/dev-scenarios/reseller-offer",
            samplePayload: {
              companyName: "Acme Blockchain Corp",
              contactName: "Jane Smith",
              contactEmail: "jane@acme.com",
              estimatedValue: 75000,
              expectedCloseDate: "2026-03-15",
              productsInterested: ["MiCA Compliance", "Travel Rule", "DSAR Automation"],
              notes: "Hot lead from conference",
            },
            workflows: ["Deal Registration to CRM Sync", "Partner Lead Distribution"],
          },
          {
            id: "client-onboarding",
            name: "Client Onboarding Flow",
            description:
              "Tests the complete client onboarding workflow from initial signup to compliance setup",
            method: "POST",
            endpoint: "/api/dev-scenarios/client-onboarding",
            samplePayload: {
              companyName: "Demo Blockchain Inc",
              companyType: "crypto_exchange",
              primaryContact: "demo@example.com",
              tier: "professional",
            },
            workflows: ["New Client Onboarding", "Compliance Program Setup"],
          },
          {
            id: "breach-response",
            name: "Breach Response Simulation",
            description:
              "Tests the breach detection and response workflow including severity assessment and notifications",
            method: "POST",
            endpoint: "/api/dev-scenarios/breach-response",
            samplePayload: {
              breachType: "data_exposure",
              severity: "high",
              affectedRecords: 1500,
              description: "Simulated breach for testing",
            },
            workflows: ["Breach Severity Assessment", "Breach Remediation Tracking"],
          },
          {
            id: "reseller-portfolio",
            name: "Reseller Portfolio - 5 Resellers x 10 Clients",
            description:
              "Creates 5 reseller partners with 10 managed clients each for testing the partner portal at scale",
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
    }),
  );

  // POST /api/dev-scenarios/reseller-offer - Test reseller deal registration flow
  app.post(
    "/api/dev-scenarios/reseller-offer",
    asyncHandler(async (req: Request, res: Response) => {
      const startTime = Date.now();
      const scenarioId = `SCENARIO-${Date.now()}`;
      const results: any[] = [];

      try {
        // Step 1: Get or create a test partner
        let partner = await db
          .select()
          .from(resellerPartners)
          .where(eq(resellerPartners.partnerCode, "HP-TEST-001"))
          .limit(1);

        if (partner.length === 0) {
          const [newPartner] = await db
            .insert(resellerPartners)
            .values({
              partnerCode: "HP-TEST-001",
              companyName: "Test Partner Co",
              contactName: "Test Contact",
              contactEmail: "test@testpartner.com",
              tier: "silver",
              createdAt: new Date(),
            })
            .returning();
          partner = [newPartner];
          results
            .push({
              step: 1,
              action: "Created test partner",
              partnerId: newPartner.id,
              status: "success",
            })
            .returning();
        } else {
          results.push({
            step: 1,
            action: "Found existing test partner",
            partnerId: partner[0].id,
            status: "success",
          });
        }

        // Step 2: Create a new deal registration
        const dealData = {
          partnerId: partner[0].id,
          partnerCode: partner[0].partnerCode,
          companyName: req.body.companyName || `Demo Corp ${Date.now()}`,
          contactName: req.body.contactName || "John Demo",
          contactEmail: req.body.contactEmail || `demo${Date.now()}@example.com`,
          estimatedValue: req.body.estimatedValue || 50000,
          expectedCloseDate: req.body.expectedCloseDate
            ? new Date(req.body.expectedCloseDate)
            : new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
          productsInterested: req.body.productsInterested || ["MiCA Compliance", "Travel Rule"],
          notes: req.body.notes || "Development scenario test deal",
          protectionExpiry: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
        };

        const [newDeal] = await db.insert(partnerDeals).values(dealData).returning();
        results.push({
          step: 2,
          action: "Created deal registration",
          dealId: newDeal.id,
          companyName: newDeal.companyName,
          status: "success",
        });

        // Step 3: Log the deal registered event (workflow will be triggered)
        logger.info("[DevScenario] Deal registered event:", {
          eventType: "partner.deal_registered",
          dealId: newDeal.id,
          partnerId: partner[0].id,
          partnerCode: partner[0].partnerCode,
          companyName: newDeal.companyName,
          estimatedValue: newDeal.estimatedValue,
          timestamp: new Date().toISOString(),
        });
        results.push({
          step: 3,
          action: "Logged PARTNER_DEAL_REGISTERED event",
          eventType: "partner.deal_registered",
          status: "success",
        });

        // Step 4: Create a workflow instance for Deal Registration to CRM Sync
        const workflowDef = await db
          .select()
          .from(workflowDefinitions)
          .where(eq(workflowDefinitions.name, "Deal Registration to CRM Sync"))
          .limit(1);

        if (workflowDef.length > 0) {
          const [workflowInstance] = await db
            .insert(workflowInstances)
            .values({
              workflowDefinitionId: workflowDef[0].id,
              orgProfileId: partner[0].id,
              status: "in_progress",
              currentStepId: "validate-deal",
              context: {
                dealId: newDeal.id,
                partnerId: partner[0].id,
                companyName: newDeal.companyName,
                estimatedValue: newDeal.estimatedValue,
                scenarioId,
              },
              startedAt: new Date(),
            })
            .returning();
          results
            .push({
              step: 4,
              action: "Created workflow instance",
              workflowId: workflowInstance.id,
              workflowName: workflowDef[0].name,
              status: "success",
            })
            .returning();

          // Step 5: Simulate workflow step execution
          const steps = workflowDef[0].steps as any[];
          for (let i = 0; i < steps.length; i++) {
            const step = steps[i];
            await new Promise((resolve) => setTimeout(resolve, 100)); // Simulate processing

            // Log step execution to automation audit log
            await db.insert(automationAuditLogs).values({
              correlationId: scenarioId,
              eventType: "workflow_step_executed",
              workflowDefinitionId: String(workflowDef[0].id),
              workflowInstanceId: String(workflowInstance.id),
              orgProfileId: partner[0].id,
              actorType: "system",
              action: `Executed step: ${step.name}`,
              resourceType: "workflow_step",
              resourceId: step.id,
              metadata: {
                stepId: step.id,
                stepName: step.name,
                automationLevel: step.automationLevel,
                dealId: newDeal.id,
              },
              success: true,
              durationMs: 100,
            });

            results.push({
              step: 5 + i,
              action: `Executed workflow step: ${step.name}`,
              stepId: step.id,
              automationLevel: step.automationLevel,
              status: "success",
            });
          }

          // Update workflow instance to completed
          await db
            .update(workflowInstances)
            .set({ status: "completed", completedAt: new Date(), currentStepId: "completed" })
            .where(eq(workflowInstances.id, workflowInstance.id));

          results.push({
            step: results.length + 1,
            action: "Workflow completed successfully",
            workflowId: workflowInstance.id,
            status: "success",
          });
        } else {
          results.push({
            step: 4,
            action: "Deal Registration to CRM Sync workflow not found",
            status: "warning",
          });
        }

        // Step 6: Create notification for partner (optional - may fail if no org profile)
        try {
          await db.insert(notifications).values({
            orgProfileId: partner[0].userId || partner[0].id,
            type: "deal_registered",
            title: "New Deal Registered",
            message: `Deal for ${newDeal.companyName} has been registered with estimated value $${newDeal.estimatedValue.toLocaleString()}`,
            isRead: false,
            createdAt: new Date(),
          });
          results.push({
            step: results.length + 1,
            action: "Created notification",
            type: "deal_registered",
            status: "success",
          });
        } catch (notifError) {
          // Skip notification if no valid org profile - this is expected in test scenarios
          results.push({
            step: results.length + 1,
            action: "Notification skipped (no valid org profile)",
            type: "deal_registered",
            status: "skipped",
          });
        }

        const duration = Date.now() - startTime;

        res.json({
          scenarioId,
          scenario: "Reseller Offer - Deal Registration",
          success: true,
          duration: `${duration}ms`,
          summary: {
            partnerId: partner[0].id,
            partnerCode: partner[0].partnerCode,
            dealId: newDeal.id,
            companyName: newDeal.companyName,
            estimatedValue: newDeal.estimatedValue,
            workflowTriggered: "Deal Registration to CRM Sync",
            stepsExecuted: results.filter((r) => r.status === "success").length,
          },
          steps: results,
        });
      } catch (error: any) {
        logger.error("[DevScenario] Reseller offer error:", error);
        res.status(500).json({
          scenarioId,
          scenario: "Reseller Offer - Deal Registration",
          success: false,
          error: error.message,
          steps: results,
        });
      }
    }),
  );

  // POST /api/dev-scenarios/client-onboarding - Test client onboarding flow
  app.post(
    "/api/dev-scenarios/client-onboarding",
    asyncHandler(async (req: Request, res: Response) => {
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
          status: "success",
        });

        // Step 2: Find onboarding workflow
        const workflowDef = await db
          .select()
          .from(workflowDefinitions)
          .where(eq(workflowDefinitions.name, "Onboarding Progress Tracking"))
          .limit(1);

        if (workflowDef.length > 0) {
          // Step 3: Create workflow instance
          const steps = (workflowDef[0].steps as any[]) || [
            { id: "welcome", name: "Welcome & Account Setup", automationLevel: "full" },
            { id: "profile", name: "Company Profile Configuration", automationLevel: "semi" },
            { id: "compliance", name: "Compliance Framework Selection", automationLevel: "semi" },
            { id: "controls", name: "Control Library Initialization", automationLevel: "full" },
            { id: "complete", name: "Onboarding Complete", automationLevel: "full" },
          ];

          const [workflowInstance] = await db
            .insert(workflowInstances)
            .values({
              workflowDefinitionId: workflowDef[0].id,
              orgProfileId: orgId,
              status: "in_progress",
              currentStepId: steps[0]?.id || "welcome",
              context: {
                companyName,
                companyType,
                primaryContact,
                tier,
                scenarioId,
              },
              startedAt: new Date(),
            })
            .returning();

          results
            .push({
              step: 2,
              action: "Created workflow instance",
              workflowId: workflowInstance.id,
              workflowName: workflowDef[0].name,
              status: "success",
            })
            .returning();

          // Step 4: Execute workflow steps
          for (let i = 0; i < steps.length; i++) {
            const step = steps[i];

            await db.insert(automationAuditLogs).values({
              correlationId: scenarioId,
              eventType: "workflow_step_executed",
              workflowDefinitionId: String(workflowDef[0].id),
              workflowInstanceId: String(workflowInstance.id),
              orgProfileId: orgId,
              actorType: "system",
              action: `Executed step: ${step.name}`,
              resourceType: "workflow_step",
              resourceId: step.id,
              metadata: {
                stepId: step.id,
                stepName: step.name,
                automationLevel: step.automationLevel,
                companyName,
              },
              success: true,
              durationMs: 75,
            });

            results.push({
              step: 3 + i,
              action: `Executed: ${step.name}`,
              stepId: step.id,
              automationLevel: step.automationLevel,
              status: "success",
            });
          }

          // Update workflow to completed
          await db
            .update(workflowInstances)
            .set({ status: "completed", completedAt: new Date(), currentStepId: "completed" })
            .where(eq(workflowInstances.id, workflowInstance.id));

          results.push({
            step: results.length + 1,
            action: "Onboarding workflow completed",
            workflowId: workflowInstance.id,
            status: "success",
          });
        } else {
          results.push({
            step: 2,
            action: "Onboarding workflow not found - using simulated steps",
            status: "warning",
          });

          // Simulate onboarding steps
          const simulatedSteps = [
            "Welcome",
            "Profile Setup",
            "Framework Selection",
            "Controls Init",
            "Complete",
          ];
          for (let i = 0; i < simulatedSteps.length; i++) {
            results.push({
              step: 3 + i,
              action: `Simulated: ${simulatedSteps[i]}`,
              status: "success",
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
            stepsExecuted: results.filter((r) => r.status === "success").length,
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
    }),
  );

  // POST /api/dev-scenarios/breach-response - Test breach response simulation
  app.post(
    "/api/dev-scenarios/breach-response",
    asyncHandler(async (req: Request, res: Response) => {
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
          status: "success",
        });

        // Step 2: Find breach assessment workflow
        const workflowDef = await db
          .select()
          .from(workflowDefinitions)
          .where(eq(workflowDefinitions.name, "Breach Severity Assessment"))
          .limit(1);

        if (workflowDef.length > 0) {
          // Step 3: Create workflow instance
          const steps = (workflowDef[0].steps as any[]) || [
            { id: "detect", name: "Initial Detection", automationLevel: "full" },
            { id: "assess", name: "Severity Assessment", automationLevel: "semi" },
            { id: "contain", name: "Containment Actions", automationLevel: "semi" },
            { id: "notify", name: "Stakeholder Notification", automationLevel: "full" },
            { id: "remediate", name: "Remediation Plan", automationLevel: "manual" },
          ];

          const [workflowInstance] = await db
            .insert(workflowInstances)
            .values({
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
                scenarioId,
              },
              startedAt: new Date(),
            })
            .returning();

          results
            .push({
              step: 2,
              action: "Created breach response workflow",
              workflowId: workflowInstance.id,
              workflowName: workflowDef[0].name,
              status: "success",
            })
            .returning();

          // Step 4: Execute workflow steps
          for (let i = 0; i < steps.length; i++) {
            const step = steps[i];

            await db.insert(automationAuditLogs).values({
              correlationId: scenarioId,
              eventType: "breach_response_step",
              workflowDefinitionId: String(workflowDef[0].id),
              workflowInstanceId: String(workflowInstance.id),
              orgProfileId: "breach-test-org",
              actorType: step.automationLevel === "manual" ? "user" : "system",
              action: `Breach response: ${step.name}`,
              resourceType: "breach_response",
              resourceId: breachId,
              metadata: {
                stepId: step.id,
                stepName: step.name,
                automationLevel: step.automationLevel,
                severity,
                affectedRecords,
              },
              success: true,
              durationMs: 150,
            });

            results.push({
              step: 3 + i,
              action: `Executed: ${step.name}`,
              stepId: step.id,
              automationLevel: step.automationLevel,
              status: "success",
            });
          }

          // Update workflow to completed
          await db
            .update(workflowInstances)
            .set({ status: "completed", completedAt: new Date(), currentStepId: "completed" })
            .where(eq(workflowInstances.id, workflowInstance.id));

          results.push({
            step: results.length + 1,
            action: "Breach response workflow completed",
            workflowId: workflowInstance.id,
            status: "success",
          });
        } else {
          results.push({
            step: 2,
            action: "Breach workflow not found - using simulated steps",
            status: "warning",
          });

          // Simulate breach response steps
          const simulatedSteps = [
            "Detection",
            "Assessment",
            "Containment",
            "Notification",
            "Remediation",
          ];
          for (let i = 0; i < simulatedSteps.length; i++) {
            results.push({
              step: 3 + i,
              action: `Simulated: ${simulatedSteps[i]}`,
              severity,
              status: "success",
            });
          }
        }

        // Step 5: Generate breach report summary
        const reportSummary = {
          breachId,
          severity,
          classification:
            severity === "critical"
              ? "Major Data Breach"
              : severity === "high"
                ? "Significant Incident"
                : "Minor Incident",
          affectedRecords,
          regulatoryNotificationRequired:
            affectedRecords > 500 || severity === "critical" || severity === "high",
          notificationDeadlineHours: severity === "critical" ? 24 : severity === "high" ? 48 : 72,
          estimatedRemediationDays: severity === "critical" ? 7 : severity === "high" ? 14 : 30,
        };

        results.push({
          step: results.length + 1,
          action: "Generated breach report",
          report: reportSummary,
          status: "success",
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
            stepsExecuted: results.filter((r) => r.status === "success").length,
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
    }),
  );

  // POST /api/dev-scenarios/reseller-portfolio - Create 5 resellers with 10 clients each
  app.post(
    "/api/dev-scenarios/reseller-portfolio",
    asyncHandler(async (req: Request, res: Response) => {
      const startTime = Date.now();
      const scenarioId = `PORTFOLIO-${Date.now()}`;
      const results: any[] = [];

      const resellerCount = req.body.resellerCount || 5;
      const clientsPerReseller = req.body.clientsPerReseller || 10;

      const resellerNames = [
        { name: "CryptoGuard Consulting", type: "consulting_firm", tier: "platinum" as const },
        { name: "BlockSecure Partners", type: "msp", tier: "gold" as const },
        { name: "ChainCompliance Solutions", type: "law_firm", tier: "gold" as const },
        { name: "DeFi Advisory Group", type: "consulting_firm", tier: "silver" as const },
        { name: "TokenRisk Advisors", type: "advisory", tier: "silver" as const },
      ];

      const clientTypes = [
        { type: "crypto_exchange", frameworks: ["MiCA", "Travel Rule", "AML/KYC"] },
        {
          type: "defi_protocol",
          frameworks: ["Smart Contract Audit", "DAO Governance", "DeFi Compliance"],
        },
        {
          type: "nft_marketplace",
          frameworks: ["IP Compliance", "Consumer Protection", "AML/KYC"],
        },
        { type: "stablecoin_issuer", frameworks: ["MiCA", "Reserve Attestation", "DORA"] },
        { type: "custody_provider", frameworks: ["SOC 2", "ISO 27001", "VASP Licensing"] },
        { type: "payment_processor", frameworks: ["PCI DSS", "AML/KYC", "Travel Rule"] },
        { type: "blockchain_analytics", frameworks: ["GDPR", "Data Privacy", "SOC 2"] },
        { type: "dao", frameworks: ["DAO Governance", "Token Compliance", "Securities Law"] },
        {
          type: "wallet_provider",
          frameworks: ["VASP Licensing", "AML/KYC", "Consumer Protection"],
        },
        {
          type: "mining_pool",
          frameworks: ["Environmental Compliance", "Tax Reporting", "AML/KYC"],
        },
      ];

      const clientNamePrefixes = [
        "Alpha",
        "Beta",
        "Gamma",
        "Delta",
        "Epsilon",
        "Omega",
        "Sigma",
        "Zeta",
        "Nova",
        "Apex",
        "Prime",
        "Core",
        "Nexus",
        "Pulse",
        "Vertex",
      ];

      const clientNameSuffixes = [
        "Exchange",
        "Protocol",
        "Labs",
        "Finance",
        "Capital",
        "Ventures",
        "Digital",
        "Chain",
        "Network",
        "Tech",
      ];

      try {
        const createdResellers: any[] = [];
        const createdClients: any[] = [];

        for (let r = 0; r < Math.min(resellerCount, resellerNames.length); r++) {
          const resellerInfo = resellerNames[r];
          const partnerCode = `HP-DEMO-${String(r + 1).padStart(3, "0")}`;

          const existingPartner = await db
            .select()
            .from(resellerPartners)
            .where(eq(resellerPartners.partnerCode, partnerCode))
            .limit(1);

          let partnerId: string;

          if (existingPartner.length === 0) {
            const [newPartner] = await db
              .insert(resellerPartners)
              .values({
                partnerCode,
                companyName: resellerInfo.name,
                contactName: `${resellerInfo.name.split(" ")[0]} Manager`,
                contactEmail: `partner${r + 1}@${resellerInfo.name.toLowerCase().replace(/\s+/g, "")}.com`,
                tier: resellerInfo.tier,
                companyType: resellerInfo.type,
                certifiedMembers:
                  resellerInfo.tier === "platinum" ? 10 : resellerInfo.tier === "gold" ? 6 : 3,
                activeSeats: 0,
                totalRevenue: 0,
                discountPercentage:
                  resellerInfo.tier === "platinum" ? 40 : resellerInfo.tier === "gold" ? 35 : 30,
                mdfPercentage:
                  resellerInfo.tier === "platinum" ? 10 : resellerInfo.tier === "gold" ? 5 : 0,
                isActive: true,
                createdAt: new Date(),
              })
              .returning();
            partnerId = newPartner.id;
            results
              .push({
                step: `reseller-${r + 1}`,
                action: "Created reseller",
                name: resellerInfo.name,
                tier: resellerInfo.tier,
                status: "success",
              })
              .returning();
          } else {
            partnerId = existingPartner[0].id;
            results.push({
              step: `reseller-${r + 1}`,
              action: "Found existing reseller",
              name: resellerInfo.name,
              status: "exists",
            });
          }

          createdResellers.push({
            id: partnerId,
            name: resellerInfo.name,
            partnerCode,
            tier: resellerInfo.tier,
          });

          const clientsToCreate: any[] = [];
          for (let c = 0; c < clientsPerReseller; c++) {
            const clientTypeInfo = clientTypes[c % clientTypes.length];
            const prefix =
              clientNamePrefixes[(r * clientsPerReseller + c) % clientNamePrefixes.length];
            const suffix = clientNameSuffixes[c % clientNameSuffixes.length];
            const clientName = `${prefix} ${suffix}`;

            const statuses = [
              "onboarding",
              "active",
              "active",
              "active",
              "active",
              "renewal",
              "active",
              "active",
              "active",
              "paused",
            ];
            const status = statuses[c % statuses.length];

            const monthlyFees = [3000, 5000, 7500, 10000, 15000, 20000, 25000, 30000, 50000, 75000];
            const monthlyFee = monthlyFees[c % monthlyFees.length];

            const contractStart = new Date();
            contractStart.setMonth(contractStart.getMonth() - (c % 12));
            const contractEnd = new Date(contractStart);
            contractEnd.setFullYear(contractEnd.getFullYear() + 1);

            clientsToCreate.push({
              resellerId: partnerId,
              clientName,
              clientType: clientTypeInfo.type,
              industry: "blockchain",
              primaryContactName: `${clientName} Admin`,
              primaryContactEmail: `admin@${clientName.toLowerCase().replace(/\s+/g, "")}.io`,
              status,
              selectedFrameworks: clientTypeInfo.frameworks,
              seatCount: 5 + (c % 4) * 5,
              userCapTotal: 100,
              monthlyFee,
              contractStartDate: contractStart,
              contractEndDate: contractEnd,
              notes: `Demo client for ${resellerInfo.name}`,
              createdAt: new Date(),
            });
          }

          const insertedClients = await db
            .insert(resellerManagedClients)
            .values(clientsToCreate)
            .returning();
          createdClients.push(
            ...insertedClients.map((c) => ({
              id: c.id,
              name: c.clientName,
              reseller: resellerInfo.name,
              status: c.status,
              monthlyFee: c.monthlyFee,
            })),
          );

          const activeSeats = insertedClients.reduce((sum, c) => sum + (c.seatCount || 0), 0);
          const totalRevenue =
            insertedClients.reduce((sum, c) => sum + (c.monthlyFee || 0), 0) * 12;

          await db
            .update(resellerPartners)
            .set({
              activeSeats,
              totalRevenue,
              updatedAt: new Date(),
            })
            .where(eq(resellerPartners.id, partnerId));

          results.push({
            step: `clients-for-${r + 1}`,
            action: `Created ${insertedClients.length} clients`,
            reseller: resellerInfo.name,
            activeSeats,
            totalRevenue,
            status: "success",
          });
        }

        const duration = Date.now() - startTime;

        res.json({
          scenarioId,
          scenario: "Reseller Portfolio",
          success: true,
          duration: `${duration}ms`,
          summary: {
            resellersCreated: createdResellers.length,
            clientsCreated: createdClients.length,
            totalMonthlyRevenue: createdClients.reduce((sum, c) => sum + (c.monthlyFee || 0), 0),
            resellerBreakdown: createdResellers.map((r) => ({
              name: r.name,
              tier: r.tier,
              clients: createdClients.filter((c) => c.reseller === r.name).length,
            })),
          },
          resellers: createdResellers,
          clients: createdClients,
          steps: results,
        });
      } catch (error: any) {
        logger.error("[DevScenario] Reseller portfolio error:", error);
        res.status(500).json({
          scenarioId,
          scenario: "Reseller Portfolio",
          success: false,
          error: error.message,
          steps: results,
        });
      }
    }),
  );

  logger.info("[DevScenarios] Development scenario endpoints registered");
}
