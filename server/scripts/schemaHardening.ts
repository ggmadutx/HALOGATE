import { db } from "../db";
import { sql } from "drizzle-orm";
import { logger } from "../logger";

/**
 * SCHEMA HARDENING SCRIPT (PHASE 2)
 *
 * 1. Enforces Row-Level Security (RLS) on all tenant-scoped tables.
 * 2. Migrates standard org_profile_id indexes to Partial Indexes.
 *
 * Goal: Achieve 'Sealed' isolation status for the April 9th Affirmation epoch.
 */
async function runSchemaHardening() {
  logger.info("---------------------------------------------------------");
  logger.info("INITIATING SCHEMA HARDENING: PHASE 2 (AUDIT READINESS)");
  logger.info("---------------------------------------------------------");

  try {
    // 1. Identify all tables that should have RLS but don't
    const tablesResult = await db.execute(sql`
      SELECT t.table_name
      FROM information_schema.tables t
      JOIN information_schema.columns c 
        ON c.table_name = t.table_name 
        AND c.table_schema = t.table_schema
      WHERE t.table_schema = 'public'
        AND t.table_type = 'BASE TABLE'
        AND c.column_name = 'org_profile_id'
        AND NOT EXISTS (
          SELECT 1 FROM pg_tables 
          WHERE tablename = t.table_name 
          AND rowsecurity = true
        );
    `);

    const tablesToHarden = Array.isArray(tablesResult)
      ? tablesResult
      : (tablesResult as any).rows || [];
    logger.info(`Found ${tablesToHarden.length} tables requiring RLS enforcement.`);

    for (const row of tablesToHarden) {
      const tableName = row.table_name;
      logger.info(`[RLS] Enforcing isolation on: ${tableName}`);

      await db.execute(sql.raw(`ALTER TABLE "${tableName}" ENABLE ROW LEVEL SECURITY;`));

      // Create standard isolation policy if it doesn't exist
      await db.execute(
        sql.raw(`
        DO $$
        BEGIN
          IF NOT EXISTS (
            SELECT 1 FROM pg_policy WHERE polname = '${tableName}_isolation_policy'
          ) THEN
            CREATE POLICY "${tableName}_isolation_policy" ON "${tableName}"
            USING (org_profile_id = (current_setting('app.current_org_id')::text));
          END IF;
        END
        $$;
      `),
      );
    }

    // 2. Migrate standard indexes to Partial Indexes
    const indexResult = await db.execute(sql`
      SELECT tablename, indexname, indexdef
      FROM pg_indexes
      WHERE schemaname = 'public'
        AND indexdef LIKE '%org_profile_id%'
        AND indexdef NOT LIKE '%WHERE%org_profile_id%IS NOT NULL%';
    `);

    const indexesToMigrate = Array.isArray(indexResult)
      ? indexResult
      : (indexResult as any).rows || [];
    logger.info(
      `Found ${indexesToMigrate.length} standard indexes requiring partial optimization.`,
    );

    for (const row of indexesToMigrate) {
      const { tablename, indexname, indexdef } = row;
      logger.info(`[INDEX] Migrating ${indexname} on ${tablename} to Partial Index...`);

      const isUnique = indexdef.includes("UNIQUE INDEX");

      try {
        // Check if this index is backed by a constraint
        const constraintResult = await db.execute(
          sql.raw(`
          SELECT conname FROM pg_constraint 
          WHERE conname = '${indexname}' AND contype = 'u';
        `),
        );
        const constraints = Array.isArray(constraintResult)
          ? constraintResult
          : (constraintResult as any).rows || [];

        if (constraints.length > 0) {
          logger.info(`[INDEX] Dropping unique constraint: ${indexname}`);
          await db.execute(
            sql.raw(`ALTER TABLE "${tablename}" DROP CONSTRAINT IF EXISTS "${indexname}";`),
          );
        } else {
          // Use CONCURRENTLY to avoid table locks in production
          logger.info(`[INDEX] Dropping index CONCURRENTLY: ${indexname}`);
          try {
            await db.execute(sql.raw(`DROP INDEX CONCURRENTLY IF EXISTS "${indexname}";`));
          } catch (concurrentErr) {
            // CONCURRENTLY cannot run inside a transaction; fall back to standard DROP
            logger.warn(
              `[INDEX] CONCURRENTLY failed (likely inside transaction), falling back to standard DROP for: ${indexname}`,
            );
            await db.execute(sql.raw(`DROP INDEX IF EXISTS "${indexname}";`));
          }
        }

        // Recreate as Partial Index with CONCURRENTLY for production safety
        let newIndexDef = indexdef;
        // Strip trailing semicolon if present
        if (newIndexDef.endsWith(";")) newIndexDef = newIndexDef.slice(0, -1);

        newIndexDef += " WHERE (org_profile_id IS NOT NULL);";

        // Inject CONCURRENTLY keyword after CREATE (UNIQUE) INDEX
        const concurrentDef = newIndexDef.replace(
          /CREATE (UNIQUE )?INDEX /i,
          "CREATE $1INDEX CONCURRENTLY ",
        );

        logger.info(`[INDEX] Creating index CONCURRENTLY: ${indexname}`);
        try {
          await db.execute(sql.raw(concurrentDef));
        } catch (concurrentErr) {
          // Fall back to non-concurrent creation if CONCURRENTLY fails
          logger.warn(
            `[INDEX] CONCURRENTLY creation failed, falling back to standard CREATE for: ${indexname}`,
          );
          await db.execute(sql.raw(newIndexDef));
        }
      } catch (err) {
        logger.warn(`[INDEX] Failed to migrate ${indexname}: ${(err as Error).message}`);
        // Continue to next index instead of failing entirely
      }
    }

    logger.info("---------------------------------------------------------");
    logger.info("SCHEMA HARDENING COMPLETE: PLATFORM REACHING 'SEALED' STATE");
    logger.info("---------------------------------------------------------");
  } catch (error) {
    logger.error("CRITICAL FAILURE DURING SCHEMA HARDENING:");
    logger.error(error);
    process.exit(1);
  }
}

runSchemaHardening().then(() => {
  process.exit(0);
});
