import { db } from "../../server/db";
import { aiSystems, aiAgents } from "@shared/schema";
import { eq, and } from "drizzle-orm";
import { logger } from "../../server/logger";
import { GOVERNANCE_ROLES } from "../../server/middleware/aiGovernanceGuard";

/**
 * verifyMilaEnforcement
 * Validates that the "Hard Block" and visibility rules are correctly configured.
 */
async function verifyMilaEnforcement() {
  logger.info("[Mila-Verify] Starting enforcement validation...");

  const testOrgProfileId = "F4R5_VnJ6rP3JqF97g8_k"; // Standard test tenant

  // 1. Verify Griot Registration
  const [griot] = await db
    .select()
    .from(aiSystems)
    .where(eq(aiSystems.id, "griot-native-ai"))
    .limit(1);
  if (!griot) {
    throw new Error("Griot AI Assistant not found in registry.");
  }
  logger.info(`[Mila-Verify] Griot System Status: ${griot.status}`);

  // 2. Simulate Role-Based Visibility (Logic check)
  const rolesToTest = ["admin", "compliance_officer", "auditor", "viewer"];

  // Seed a test high-risk agent if not exists
  const testAgentId = "test-high-risk-agent";
  await db
    .insert(aiAgents)
    .values({
      id: testAgentId,
      orgProfileId: testOrgProfileId,
      name: "High-Risk Test Agent",
      agentType: "autonomous",
      riskLevel: "high",
      accessScope: "full_system",
      status: "under_review", // Not active
    })
    .onConflictDoUpdate({
      target: [aiAgents.id],
      set: { status: "under_review" },
    });

  const allAgents = await db
    .select()
    .from(aiAgents)
    .where(eq(aiAgents.orgProfileId, testOrgProfileId));

  for (const role of rolesToTest) {
    const isGovernanceRole = GOVERNANCE_ROLES.includes(role);

    // Simulate list filtering logic
    const visibleAgents = allAgents.filter((agent) => {
      if (isGovernanceRole) return true;

      const isHighRisk = agent.riskLevel === "high" || agent.riskLevel === "critical";
      const isPrivileged = agent.accessScope === "full_system";
      const isBaseline = !isHighRisk && !isPrivileged;

      return isBaseline || agent.status === "active";
    });

    const canSeeHighRisk = visibleAgents.some((a) => a.id === testAgentId);

    logger.info(
      `[Mila-Verify] Role: ${role.padEnd(18)} | Governance: ${isGovernanceRole ? "YES" : "NO "} | Can See High-Risk (Inactive): ${canSeeHighRisk ? "YES" : "NO "}`,
    );

    if (isGovernanceRole && !canSeeHighRisk) {
      throw new Error(`Governance role ${role} should see high-risk agents regardless of status.`);
    }
    if (!isGovernanceRole && canSeeHighRisk) {
      throw new Error(`Standard role ${role} should NOT see inactive high-risk agents.`);
    }
  }

  // 3. Clean up test agent
  await db.delete(aiAgents).where(eq(aiAgents.id, testAgentId));

  logger.info("[Mila-Verify] All logic checks passed.");
  process.exit(0);
}

verifyMilaEnforcement().catch((err) => {
  logger.error("[Mila-Verify] Verification failed:", err);
  process.exit(1);
});
