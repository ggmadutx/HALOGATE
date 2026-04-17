import { db } from "../server/db";
import { sql } from "drizzle-orm";
import { logger } from "../server/logger";

async function main() {
  logger.info("Applying Partial Index for policy_violation_logs.idx_violation_org...");
  
  try {
    // 1. Drop the existing index if it exists and is not partial
    // Drizzle-kit usually handles this, but since it's stuck, we do it manually.
    await db.execute(sql`DROP INDEX IF EXISTS idx_violation_org;`);
    
    // 2. Create the partial index
    await db.execute(sql`
      CREATE INDEX idx_violation_org 
      ON policy_violation_logs (org_profile_id) 
      WHERE org_profile_id IS NOT NULL;
    `);
    
    logger.info("Partial Index applied successfully.");
    process.exit(0);
  } catch (error) {
    logger.error("Failed to apply Partial Index:", error);
    process.exit(1);
  }
}

main();
