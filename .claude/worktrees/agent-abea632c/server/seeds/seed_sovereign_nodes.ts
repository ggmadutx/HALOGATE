import { db } from "../db";
import { jurisdictionNodes } from "@shared/schema/jurisdictionMesh";
import { eq } from "drizzle-orm";
import { logger } from "../logger";

const NODE_MAPPINGS: Record<string, string[]> = {
  "NG": ["NG-LAGOS-01", "NG-ABUJA-01"],
  "ZA": ["ZA-JOBURG-01"],
  "EU": ["EU-FRANKFURT-01", "EU-DUBLIN-01"],
  "US": ["US-EAST-01", "US-WEST-01"],
  "MU": ["MU-PORTLOUIS-01"]
};

async function seedSovereignNodes() {
  logger.info("--- STARTING SOVEREIGN NODE SEEDING ---");

  for (const [code, nodes] of Object.entries(NODE_MAPPINGS)) {
    logger.info(`[Seed] Mapping compute nodes for ${code}: ${nodes.join(", ")}`);
    
    try {
      await db.update(jurisdictionNodes)
        .set({ computeNodes: nodes })
        .where(eq(jurisdictionNodes.code, code));
    } catch (error) {
      logger.error(`[Seed] Failed to seed nodes for ${code}:`, error);
    }
  }

  logger.info("--- SOVEREIGN NODE SEEDING COMPLETE ---");
  process.exit(0);
}

seedSovereignNodes().catch(err => {
  logger.error("Seeding failed:", err);
  process.exit(1);
});
