
import { RemediationAgent } from "../server/services/remediationAgent";
import { logger } from "../server/logger";
import { db } from "../server/db";
import { remediationPlans } from "../shared/schema/remediation";
import { eq, desc } from "drizzle-orm";

async function verifyPredictiveRemediation() {
  logger.info("--- STARTING PREDICTIVE REMEDIATION VERIFICATION ---");

  const mockTenantId = "test-org-uuid"; // In a real test, use a valid orgProfileId

  // Manual Trigger: Propose remediation for a mock gap
  logger.info("[Test] Triggering Remediation Agent for MiCA Gap...");
  
  const agent = new RemediationAgent();
  
  try {
    const plan = await agent.proposeRemediation(
      mockTenantId,
      "Lack of Cross-Border Counterparty Surveillance",
      "MiCA",
      "Article 59"
    );

    logger.info(`[Test] Remediation Plan generated: ${plan.title}`);
    logger.info(`[Test] Status: ${plan.status}`);
    logger.info(`[Test] Citations Count: ${plan.regulatoryCitations?.length || 0}`);
    
    // Verify DB insertion
    const latestPlan = await db.query.remediationPlans.findFirst({
      where: eq(remediationPlans.orgProfileId, mockTenantId),
      orderBy: [desc(remediationPlans.createdAt)]
    });

    if (latestPlan && latestPlan.id === plan.id) {
       logger.info("[Test] Database persistence verified.");
       logger.info(`[Test] Objective (AI Reasoning): ${latestPlan.objective.substring(0, 100)}...`);
    } else {
       logger.error("[Test] Persistence failure or ID mismatch.");
    }

  } catch (error) {
    logger.error(`[Test] Verification failed: ${error}`);
  }

  logger.info("--- VERIFICATION COMPLETE ---");
}

verifyPredictiveRemediation().catch(console.error);
