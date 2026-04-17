import { db } from "../db";
import { sql } from "drizzle-orm";
import { logger } from "../logger";

async function syncSchemaDirect() {
  logger.info("[SYNC] Manually syncing schema (drizzle-kit push hung)...");
  try {
    // Audit current columns first
    const columnsResult = await db.execute(sql`
      SELECT column_name FROM information_schema.columns WHERE table_name = 'org_profiles';
    `);
    const rows = (columnsResult as any).rows || columnsResult;
    const foundColumns = Array.isArray(rows) ? rows.map((c: any) => c.column_name) : [];
    
    if (!foundColumns.includes('business_driver')) {
      logger.info("[SYNC] Adding column: business_driver");
      await db.execute(sql`ALTER TABLE org_profiles ADD COLUMN business_driver text;`);
    }
    
    if (!foundColumns.includes('target_timeline')) {
      logger.info("[SYNC] Adding column: target_timeline");
      await db.execute(sql`ALTER TABLE org_profiles ADD COLUMN target_timeline varchar;`);
    }

    // Also check for target_maturity_level and certifications (audit said they are verified, but just in case)
    if (!foundColumns.includes('target_maturity_level')) {
      logger.info("[SYNC] Adding column: target_maturity_level");
      await db.execute(sql`ALTER TABLE org_profiles ADD COLUMN target_maturity_level varchar;`);
    }
    
    if (!foundColumns.includes('certifications')) {
      logger.info("[SYNC] Adding column: certifications");
      await db.execute(sql`ALTER TABLE org_profiles ADD COLUMN certifications text[];`);
    }

    logger.info("[SYNC] Schema sync complete.");
  } catch (err) {
    logger.error("[SYNC] Direct sync failed", err);
    process.exit(1);
  }
}

syncSchemaDirect().then(() => process.exit(0));
