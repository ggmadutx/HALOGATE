import { db } from "../server/db";
import { sql } from "drizzle-orm";
import { logger } from "../server/logger";

/**
 * fixGovernanceDrift
 * Manually synchronizes the ai_agents table to include sovereignty-related columns and enums.
 */
async function fixGovernanceDrift() {
  logger.info("[Mila-Fix] Starting emergency schema synchronization...");

  try {
    // 1. Create the ai_agent_sovereignty_status enum if it doesn't exist
    logger.info("[Mila-Fix] Ensuring ai_agent_sovereignty_status enum exists...");
    await db.execute(sql`
      DO $$ BEGIN
        CREATE TYPE ai_agent_sovereignty_status AS ENUM ('compliant', 'warning', 'prohibited');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    // 2. Add missing columns to ai_agents
    logger.info("[Mila-Fix] Adding missing columns to ai_agents table...");
    
    const alterCommands = [
      sql`ALTER TABLE ai_agents ADD COLUMN IF NOT EXISTS hosted_region varchar;`,
      sql`ALTER TABLE ai_agents ADD COLUMN IF NOT EXISTS prohibited_jurisdictions text[];`,
      sql`ALTER TABLE ai_agents ADD COLUMN IF NOT EXISTS sovereignty_compliance_status ai_agent_sovereignty_status DEFAULT 'compliant';`
    ];

    for (const cmd of alterCommands) {
      await db.execute(cmd);
    }

    logger.info("[Mila-Fix] Schema synchronization complete.");
    process.exit(0);
  } catch (err) {
    logger.error("[Mila-Fix] Schema synchronization failed:", err);
    process.exit(1);
  }
}

fixGovernanceDrift();
