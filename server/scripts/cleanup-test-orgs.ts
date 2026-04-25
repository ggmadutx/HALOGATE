async function run() {
  const { db } = await import("../db");
  const { sql } = await import("drizzle-orm");
  const { logger } = await import("../logger");

  const HALOGATE_ORG_ID = process.env.HALOGATE_ORG_ID || "db48dd9f-cc7d-4e65-85cd-88d7935589c5";

  logger.info("=== Test Org Cleanup ===");
  logger.info(`Keeping Halogate org: ${HALOGATE_ORG_ID}`);

  const fks = await db.execute(sql`
    SELECT DISTINCT tc.table_name, kcu.column_name
    FROM information_schema.table_constraints AS tc
    JOIN information_schema.key_column_usage AS kcu ON tc.constraint_name = kcu.constraint_name
    JOIN information_schema.constraint_column_usage AS ccu ON ccu.constraint_name = tc.constraint_name
    WHERE tc.constraint_type = 'FOREIGN KEY' AND ccu.table_name = 'org_profiles'
    ORDER BY tc.table_name
  `);
  const refs = ((fks as any).rows || fks) as Array<{ table_name: string; column_name: string }>;
  logger.info(`Found ${refs.length} FK references to clean\n`);

  let totalDeleted = 0;
  const errors: string[] = [];

  for (const { table_name, column_name } of refs) {
    try {
      const result = await db.execute(
        sql.raw(
          `DELETE FROM "${table_name}" WHERE "${column_name}" != '${HALOGATE_ORG_ID}' AND "${column_name}" IS NOT NULL`,
        ),
      );
      const count = (result as any).rowCount || 0;
      if (count > 0) {
        logger.info(`  ${table_name}.${column_name}: ${count} rows deleted`);
        totalDeleted += count;
      }
    } catch (err: any) {
      if (err.code === "23503") {
        errors.push(`${table_name}: FK constraint — will retry`);
      } else {
        errors.push(`${table_name}: ${err.message?.slice(0, 80)}`);
      }
    }
  }

  if (errors.length > 0) {
    logger.info(`\nRetrying ${errors.length} tables with FK conflicts...`);
    for (const { table_name, column_name } of refs) {
      try {
        const result = await db.execute(
          sql.raw(
            `DELETE FROM "${table_name}" WHERE "${column_name}" != '${HALOGATE_ORG_ID}' AND "${column_name}" IS NOT NULL`,
          ),
        );
        const count = (result as any).rowCount || 0;
        if (count > 0) {
          logger.info(`  ${table_name}.${column_name}: ${count} rows deleted (retry)`);
          totalDeleted += count;
        }
      } catch (err: any) {
        if ((err as any).code !== "23503") {
          logger.error(`  SKIP ${table_name}: ${err.message?.slice(0, 80)}`);
        }
      }
    }
  }

  const orgResult = await db.execute(
    sql`DELETE FROM org_profiles WHERE id != ${HALOGATE_ORG_ID} RETURNING id`,
  );
  const orgsDeleted = ((orgResult as any).rows || orgResult).length;
  logger.info(`\nDeleted ${orgsDeleted} test org_profiles`);
  logger.info(`Total rows cleaned: ${totalDeleted + orgsDeleted}`);

  const remaining = await db.execute(sql`SELECT id, org_name FROM org_profiles`);
  logger.info("\nRemaining orgs:");
  ((remaining as any).rows || remaining).forEach((r: any) =>
    logger.info(`  ${r.id} — ${r.org_name}`),
  );

  process.exit(0);
}

run().catch((e) => {
  console.error("FATAL:", e);
  process.exit(1);
});
