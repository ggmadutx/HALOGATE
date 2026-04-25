import { db } from "../server/db";
import { sql } from "drizzle-orm";
import { logger } from "../server/logger";

async function migrate() {
  logger.info("--- Migrating org_profiles for Phase 8 ---");

  try {
    await db.execute(
      sql`ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS auto_remediation_enabled BOOLEAN DEFAULT FALSE;`,
    );
    await db.execute(
      sql`ALTER TABLE org_profiles ADD COLUMN IF NOT EXISTS drift_threshold NUMERIC DEFAULT 0.6;`,
    );
    logger.info("✅ Migration successful.");
    process.exit(0);
  } catch (err) {
    logger.error("❌ Migration failed:", err);
    process.exit(1);
  }
}

migrate();
