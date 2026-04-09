
// Set dummy key BEFORE any imports that might instantiate OpenAI
process.env.OPENAI_API_KEY = "sk-dummy-key-for-test";
process.env.ANTHROPIC_API_KEY = "sk-dummy-key-for-test";

import { RemediationAgent } from "../server/services/remediationAgent";
import { logger } from "../server/logger";
import { db } from "../server/db";
import { remediationPlans, remediationTasks, complianceControls } from "../shared/schema";
import { eq, and, desc } from "drizzle-orm";

async function testRemediationLifecycle() {
  logger.info("--- STARTING REMEDIATION LIFECYCLE TEST (MOCK RAG) ---");

  // Standard Dev Org ID
  const orgProfileId = "F4R5_VnJ6rP3JqF97g8_k"; 

  try {
    const agent = new RemediationAgent();

    // 1. Find a valid control ID
    logger.info("[Test] Fetching a valid control from DB...");
    const controls = await db.select().from(complianceControls).limit(1);
    if (controls.length === 0) {
      throw new Error("No compliance controls found in database. Seed data first.");
    }
    const controlDbId = controls[0].id;
    logger.info(`[Test] Using Control: ${controls[0].name} (${controlDbId})`);

    // 2. Mock RegulatoryRAGService because we don't have real OpenAI credentials in this environment
    logger.info("[Test] Mocking RegulatoryRAGService for grounding-free test...");
    const { regulatoryRAGService } = await import("../server/services/RegulatoryRAGService");
    regulatoryRAGService.getVerifiableAdvice = async () => ({
      advice: "Mocked advice for testing lifecycle transitions.",
      citations: [{ reference: "Mock Article 1", regulation: "TEST-REG", contentPreview: "Mock content..." }]
    });

    // 3. Generate draft remediation proposal
    logger.info("[Test] Generating draft remediation proposal...");
    const planResult = await agent.proposeRemediation(
      controlDbId,
      orgProfileId,
      "AGENT:test_runner"
    );
    
    if (!planResult) throw new Error("Plan generation returned null");
    
    const planId = planResult.planId;
    logger.info(`[Test] Draft Plan Created: ${planId} (${planResult.title})`);

    // 4. Simulate Approval (Status Update)
    logger.info("[Test] Simulating CISO Approval...");
    const [updatedPlan] = await db.update(remediationPlans)
      .set({ status: "active", updatedAt: new Date() })
      .where(and(
        eq(remediationPlans.id, planId),
        eq(remediationPlans.orgProfileId, orgProfileId)
      ))
      .returning();
    
    if (updatedPlan && updatedPlan.status === "active") {
      logger.info("[Test] Plan status updated to ACTIVE.");
    } else {
      throw new Error("Failed to activate plan");
    }

    // 5. Verify Tactical Tasks are present and pending
    logger.info("[Test] Checking tactical tasks...");
    const tasks = await db.select().from(remediationTasks)
      .where(eq(remediationTasks.remediationPlanId, planId));
    
    logger.info(`[Test] Found ${tasks.length} tactical tasks.`);
    tasks.forEach(t => {
      logger.info(`  - Step ${t.stepNumber}: ${t.action} [${t.status}]`);
    });

    if (tasks.length === 0) throw new Error("No tactical tasks generated");

    // 6. Simulate Completing a Task
    logger.info("[Test] Simulating completion of Step 1...");
    const [completedTask] = await db.update(remediationTasks)
      .set({ status: "completed", updatedAt: new Date() })
      .where(and(
        eq(remediationTasks.id, tasks[0].id),
        eq(remediationTasks.orgProfileId, orgProfileId)
      ))
      .returning();

    if (completedTask && completedTask.status === "completed") {
      logger.info(`[Test] Task ${completedTask.id} status verified: ${completedTask.status}`);
    } else {
      throw new Error("Failed to complete task");
    }

    logger.info("[Test] Lifecycle test passed SUCCESSFULLY.");

  } catch (error: any) {
    logger.error(`[Test] Lifecycle test failed: ${error.message}`);
    // Extract PG error details if available
    const pgError = error.driverError || error;
    if (pgError.code) logger.error(`[Test] Code: ${pgError.code}`);
    if (pgError.detail) logger.error(`[Test] Detail: ${pgError.detail}`);
    if (pgError.hint) logger.error(`[Test] Hint: ${pgError.hint}`);
    if (pgError.schema) logger.error(`[Test] Schema: ${pgError.schema}`);
    if (pgError.table) logger.error(`[Test] Table: ${pgError.table}`);
    if (pgError.column) logger.error(`[Test] Column: ${pgError.column}`);
    if (pgError.stack) logger.error(`[Test] Stack trace: ${pgError.stack}`);
    process.exit(1);
  }

  logger.info("--- TEST COMPLETE ---");
  process.exit(0);
}

testRemediationLifecycle();
