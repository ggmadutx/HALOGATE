import { db } from "../server/db";
import { aiSystems } from "@shared/schema";
import { eq } from "drizzle-orm";
import { logger } from "../server/logger";

/**
 * seedNativeAiSystems
 * Registers core platform AI features as "AI Systems" in the governance framework.
 */
async function seedNativeAiSystems() {
  logger.info("[Mila-Seed] Registering core platform AI systems...");

  const nativeSystems = [
    {
      id: "griot-native-ai",
      name: "Griot AI Assistant",
      description:
        "Autonomous reasoning and narrative generation assistant for multi-jurisdictional compliance.",
      purpose: "Provide intelligent guidance and RAG-based analysis of regulatory corridors.",
      aiType: "generative_ai",
      riskCategory: "limited",
      deploymentStatus: "production",
      status: "approved", // Pre-approved as a native core component
      humanOversight: true,
      humanOversightDescription: "Admins review narrative outputs and trace logs periodically.",
      orgProfileId: null, // Global system
    },
  ];

  for (const system of nativeSystems) {
    try {
      const [existing] = await db
        .select()
        .from(aiSystems)
        .where(eq(aiSystems.id, system.id))
        .limit(1);

      if (existing) {
        logger.info(
          `[Mila-Seed] System already exists: ${system.name} (${system.id}). Updating...`,
        );
        await db
          .update(aiSystems)
          .set({ ...system, updatedAt: new Date() })
          .where(eq(aiSystems.id, system.id));
      } else {
        logger.info(`[Mila-Seed] Registering new system: ${system.name} (${system.id})`);
        await db.insert(aiSystems).values(system);
      }
    } catch (err) {
      logger.error(`[Mila-Seed] Failed to seed system ${system.name}:`, err);
    }
  }

  logger.info("[Mila-Seed] Seeding complete.");
  process.exit(0);
}

seedNativeAiSystems().catch((err) => {
  logger.error("[Mila-Seed] Error during seeding:", err);
  process.exit(1);
});
